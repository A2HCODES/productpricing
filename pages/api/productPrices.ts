import { PrismaClient } from '@prisma/client';
import { NextApiRequest, NextApiResponse } from 'next';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  switch (req.method) {
    case 'GET':
      try {
        const productPrices = await prisma.productPrice.findMany({
          include: { product: true, customerType: true },
        });
        res.status(200).json(productPrices);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch product prices' });
      }
      break;
    case 'POST':
      console.log('Received data for creation:', req.body);

      const { productId, customerTypeId, price, bonus } = req.body;
      console.log('Parsed data for creation:', { productId, customerTypeId, price, bonus });
      const bonusValue = bonus ? parseInt(bonus, 10) : null;

      // Check for duplicate entry before creating a new product price
      const existingPrice = await prisma.productPrice.findFirst({
        where: {
          productId,
          customerTypeId,
        },
      });

      if (existingPrice) {
        console.warn('Duplicate entry detected:', { productId, customerTypeId });
        res.status(400).json({ error: 'A price for this product and customer type already exists.' });
        return;
      }

      // Ensure only required fields are passed to Prisma
      const newProductPrice = await prisma.productPrice.create({
        data: {
          productId,
          customerTypeId,
          price,
          bonus: bonusValue,
        },
      });

      console.log('Product price created successfully:', newProductPrice);
      res.status(201).json(newProductPrice);
      break;

    case 'PUT':
      console.log('Received data for update:', req.body);

      try {
        const { id, productId, customerTypeId, price, bonus } = req.body;
        console.log('Parsed data for update:', { id, productId, customerTypeId, price, bonus });
        const updatedPrice = await prisma.productPrice.update({
          where: { id },
          data: { productId, customerTypeId, price, bonus },
        });
        res.status(200).json(updatedPrice);
      } catch (error) {
        let details = '';
        if (error instanceof Error) {
          details = error.message;
        } else {
          details = String(error);
        }
        res.status(500).json({ error: 'Failed to update product price', details });
      }
      break;

    case 'DELETE':
      try {
        const { id } = req.body;
        await prisma.productPrice.delete({ where: { id } });
        res.status(204).end();
      } catch (error) {
        let details = '';
        if (error instanceof Error) {
          details = error.message;
        } else {
          details = String(error);
        }
        res.status(500).json({ error: 'Failed to delete product price', details });
      }
      break;

    default:
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}