import { PrismaClient } from '@prisma/client';
import { NextApiRequest, NextApiResponse } from 'next';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  switch (req.method) {
    case 'GET':
      try {
        const customerTypes = await prisma.customerType.findMany();
        res.status(200).json(customerTypes);
      } catch (error) {
        res.status(500).json({ error: 'Failed to fetch customer types' });
      }
      break;
    case 'POST':
      try {
        const { name } = req.body;
        const newCustomerType = await prisma.customerType.create({
          data: { name },
        });
        res.status(201).json(newCustomerType);
      } catch (error) {
        res.status(500).json({ error: 'Failed to create customer type' });
      }
      break;

    case 'PUT':
      try {
        const { id, name } = req.body;
        const updatedCustomerType = await prisma.customerType.update({
          where: { id },
          data: { name },
        });
        res.status(200).json(updatedCustomerType);
      } catch (error) {
        let details = '';
        if (error instanceof Error) {
          details = error.message;
        } else {
          details = String(error);
        }
        res.status(500).json({ error: 'Failed to update customer type', details });
      }
      break;

    case 'DELETE':
      try {
        const { id } = req.body;
        await prisma.customerType.delete({ where: { id } });
        res.status(204).end();
      } catch (error) {
        let details = '';
        if (error instanceof Error) {
          details = error.message;
        } else {
          details = String(error);
        }
        res.status(500).json({ error: 'Failed to delete customer type', details });
      }
      break;
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}