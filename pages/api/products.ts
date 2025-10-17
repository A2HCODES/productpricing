import { Formidable, Fields, Files } from 'formidable';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import { NextApiRequest, NextApiResponse } from 'next';

export const config = {
  api: {
    bodyParser: false,
  },
};

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('Request received:', req.method);
  console.log('Request body:', req.body);
  console.log('Request headers:', req.headers);

  if (!req.headers['content-type']) {
    console.warn('Content-Type header is missing. Proceeding without validation.');
  }

  if (!fs.existsSync(path.join(process.cwd(), 'public/images'))) {
    console.error('Upload directory does not exist. Creating it now.');
    fs.mkdirSync(path.join(process.cwd(), 'public/images'), { recursive: true });
  }

  console.log('Upload directory is ready.');

  switch (req.method) {
    case 'POST':
      const form = new Formidable({
        uploadDir: path.join(process.cwd(), 'public/images'),
        keepExtensions: true,
      });

      console.log('Parsing form data...');

      form.parse(req, async (err: Error | null, fields: Fields, files: Files) => {
        if (err) {
          console.error('Error parsing form:', err);
          res.status(500).json({ error: 'Failed to process the file upload' });
          return;
        }

        console.log('Fields:', fields);
        console.log('Files:', files);

        const { name, scientificName, nameEn, scientificNameEn, package: packageType, available } = fields;
        const imageFile = Array.isArray(files.image) ? files.image[0] : files.image;

        if (!imageFile) {
          console.warn('No image file uploaded, proceeding without image.');
        }

        const nameString = Array.isArray(name) ? name[0] : name || '';
        const scientificNameString = Array.isArray(scientificName) ? scientificName[0] : scientificName || '';
        const nameEnString = Array.isArray(nameEn) ? nameEn[0] : nameEn || '';
        const scientificNameEnString = Array.isArray(scientificNameEn) ? scientificNameEn[0] : scientificNameEn || '';
        const packageString = Array.isArray(packageType) ? packageType[0] : packageType || '';
        const isAvailable = Array.isArray(available) ? available[0] === 'true' : available === 'true';
        const imageUrl = imageFile && imageFile.filepath ? `/images/${path.basename(imageFile.filepath)}` : null;
        const cartonQuantity = Array.isArray(fields.cartonQuantity) ? parseInt(fields.cartonQuantity[0]) : parseInt(fields.cartonQuantity || '0');
        const expiryDate = Array.isArray(fields.expiryDate) ? fields.expiryDate[0] : fields.expiryDate || null;

        try {
          const newProduct = await prisma.product.create({
            data: {
              name: nameString,
              nameEn: nameEnString,
              scientificName: scientificNameString,
              scientificNameEn: scientificNameEnString,
              package: packageString,
              cartonQuantity: cartonQuantity,
              expiryDate: expiryDate ? new Date(expiryDate) : null,
              available: isAvailable,
              imageUrl,
            },
          });
          console.log('Product created:', newProduct);
          res.status(201).json(newProduct);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.error('Error creating product:', errorMessage);
          res.status(500).json({ error: 'Failed to create product', details: errorMessage });
        }
      });
      break;
    case 'GET':
      console.log('Processing GET request for products...');

      try {
        const products = await prisma.product.findMany({ include: { prices: true } });
        console.log('Fetched products:', products);
        res.status(200).json(products);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error('Error fetching products:', errorMessage);
        res.status(500).json({ error: 'Failed to fetch products', details: errorMessage });
      }
      break;

    case 'PUT':
      const formPut = new Formidable({
        uploadDir: path.join(process.cwd(), 'public/images'),
        keepExtensions: true,
      });

      console.log('Parsing form data for PUT request...');

      formPut.parse(req, async (err: Error | null, fields: Fields, files: Files) => {
        if (err) {
          console.error('Error parsing form:', err);
          res.status(500).json({ error: 'Failed to process the file upload' });
          return;
        }

        console.log('Fields:', fields);
        console.log('Files:', files);

        const { id, name, scientificName, nameEn, scientificNameEn, package: packageType, available } = fields;
        const imageFile = Array.isArray(files.image) ? files.image[0] : files.image;

        if (!id || !name || !scientificName || !packageType || available === undefined) {
          console.error('Validation failed. Missing required fields:', { id, name, scientificName, packageType, available });
          res.status(400).json({ error: 'Validation failed. Missing required fields.' });
          return;
        }

        const nameString = Array.isArray(name) ? name[0] : name || '';
        const scientificNameString = Array.isArray(scientificName) ? scientificName[0] : scientificName || '';
        const nameEnString = Array.isArray(fields.nameEn) ? fields.nameEn[0] : fields.nameEn || '';
        const scientificNameEnString = Array.isArray(fields.scientificNameEn) ? fields.scientificNameEn[0] : fields.scientificNameEn || '';
        const packageString = Array.isArray(packageType) ? packageType[0] : packageType || '';
        const isAvailable = Array.isArray(available) ? available[0] === 'true' : available === 'true';
        const imageUrl = imageFile && imageFile.filepath ? `/images/${path.basename(imageFile.filepath)}` : null;
        const cartonQuantity = Array.isArray(fields.cartonQuantity) ? parseInt(fields.cartonQuantity[0]) : parseInt(fields.cartonQuantity || '0');
        const expiryDate = Array.isArray(fields.expiryDate) ? fields.expiryDate[0] : fields.expiryDate || null;

        try {
          const updatedProduct = await prisma.product.update({
            where: { id: Number(id) },
            data: {
              name: nameString,
              nameEn: nameEnString,
              scientificName: scientificNameString,
              scientificNameEn: scientificNameEnString,
              package: packageString,
              available: isAvailable,
              cartonQuantity: cartonQuantity,
              expiryDate: expiryDate ? new Date(expiryDate) : null,
              ...(imageUrl && { imageUrl }),
            },
          });

          console.log('Product updated successfully:', updatedProduct);
          res.status(200).json(updatedProduct);
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.error('Error updating product:', errorMessage);
          res.status(500).json({ error: 'Failed to update product', details: errorMessage });
        }
      });
      break;

    case 'DELETE':
      let deleteBody = '';
      req.on('data', (chunk) => {
        deleteBody += chunk.toString();
      });
      req.on('end', async () => {
        try {
          const parsedBody = JSON.parse(deleteBody);
          console.log('DELETE request received with ID:', parsedBody.id);

          const { id } = parsedBody;
          await prisma.product.delete({ where: { id } });
          console.log('Product deleted successfully:', id);
          res.status(204).end();
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          console.error('Error deleting product:', errorMessage);
          res.status(500).json({ error: 'Failed to delete product', details: errorMessage });
        }
      });
      return;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}