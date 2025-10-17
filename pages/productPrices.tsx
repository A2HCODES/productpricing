import { useState, useEffect } from 'react';
import axios from 'axios';

interface Product {
  id: number;
  name: string;
}

interface CustomerType {
  id: number;
  name: string;
}

interface Price {
  id: number;
  productId: number;
  customerTypeId: number;
  price: number;
  bonus: number | null;
  date: string;
}

export default function ProductPrices() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [prices, setPrices] = useState<Price[]>([]);
  const [newPrice, setNewPrice] = useState({
    productId: '',
    customerTypeId: '',
    price: '',
    bonus: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchData() {
      const productsResponse = await axios.get('/api/products');
      const customerTypesResponse = await axios.get('/api/customerTypes');
      setProducts(productsResponse.data);
      setCustomerTypes(customerTypesResponse.data);
    }
    fetchData();
  }, []);

  useEffect(() => {
    async function fetchPrices() {
      try {
        const response = await axios.get('/api/productPrices');
        setPrices(response.data);
      } catch (error) {
        console.error('Failed to fetch prices:', error);
      }
    }
    fetchPrices();
  }, []);

  const handleAddPrice = async () => {
    const formattedPrice = {
      productId: parseInt(newPrice.productId, 10),
      customerTypeId: parseInt(newPrice.customerTypeId, 10),
      price: parseFloat(newPrice.price),
      bonus: newPrice.bonus ? parseInt(newPrice.bonus, 10) : null,
    };
    console.log('Data being sent to API:', formattedPrice);

    try {
      const response = await axios.post('/api/productPrices', formattedPrice);
      alert('تمت إضافة السعر بنجاح!');
      setNewPrice({ productId: '', customerTypeId: '', price: '', bonus: '' });
    } catch (error) {
      console.error('Failed to add price:', error);
    }
  };

  const handleDeletePrice = async (id: number) => {
    try {
      await axios.delete('/api/productPrices', { data: { id } });
      setPrices(prices.filter((price) => price.id !== id));
    } catch (error) {
      console.error('Failed to delete price:', error);
    }
  };

  const handleEditClick = (price: Price) => {
    setNewPrice({
      productId: price.productId.toString(),
      customerTypeId: price.customerTypeId.toString(),
      price: price.price.toString(),
      bonus: price.bonus ? price.bonus.toString() : '',
    });
    setIsEditing(true);
    setEditingPriceId(price.id);
  };

  const handleSavePrice = async () => {
    // Validation checks
    if (!newPrice.productId || !newPrice.customerTypeId) {
      alert('يرجى اختيار الصنف والفئة قبل الإضافة أو التعديل.');
      return;
    }

    if (parseFloat(newPrice.price) <= 0) {
      alert('يرجى إدخال سعر أكبر من الصفر.');
      return;
    }

    if (newPrice.bonus && (parseInt(newPrice.bonus, 10) < 0 || parseInt(newPrice.bonus, 10) > 100)) {
      alert('يرجى إدخال نسبة بونص بين 0 و 100.');
      return;
    }

    // Check for duplicate price
    const isDuplicate = prices.some(
      (price) =>
        price.productId === parseInt(newPrice.productId, 10) &&
        price.customerTypeId === parseInt(newPrice.customerTypeId, 10) &&
        (!isEditing || price.id !== editingPriceId)
    );

    if (isDuplicate) {
      alert('يوجد سعر بالفعل لنفس الصنف والفئة.');
      return;
    }

    const formattedPrice = {
      productId: parseInt(newPrice.productId, 10),
      customerTypeId: parseInt(newPrice.customerTypeId, 10),
      price: parseFloat(newPrice.price),
      bonus: newPrice.bonus ? parseInt(newPrice.bonus, 10) : null,
    };

    try {
      if (isEditing) {
        // Update existing price
        const response = await axios.put('/api/productPrices', { id: editingPriceId, ...formattedPrice });
        alert('تم تعديل السعر بنجاح!');
        setPrices(prices.map((price) => (price.id === editingPriceId ? response.data : price)));
      } else {
        // Add new price
        const response = await axios.post('/api/productPrices', formattedPrice);
        alert('تمت إضافة السعر بنجاح!');
        setPrices([...prices, response.data]);
      }
      setNewPrice({ productId: '', customerTypeId: '', price: '', bonus: '' });
      setIsEditing(false);
      setEditingPriceId(null);
    } catch (error) {
      console.error('Failed to save price:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">إدارة الأسعار</h1>

      <div className="mb-4">
        <select
          value={newPrice.productId}
          onChange={(e) => setNewPrice({ ...newPrice, productId: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        >
          <option value="">-- اختر الصنف --</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>{product.name}</option>
          ))}
        </select>

        <select
          value={newPrice.customerTypeId}
          onChange={(e) => setNewPrice({ ...newPrice, customerTypeId: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        >
          <option value="">-- اختر الفئة --</option>
          {customerTypes.map((type) => (
            <option key={type.id} value={type.id}>{type.name}</option>
          ))}
        </select>

        <input
          type="number"
          placeholder="السعر"
          value={newPrice.price}
          onChange={(e) => setNewPrice({ ...newPrice, price: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />

        <input
          type="number"
          placeholder="البونص (%)"
          value={newPrice.bonus}
          onChange={(e) => setNewPrice({ ...newPrice, bonus: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />

        <button
          onClick={handleSavePrice}
          className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
        >
          {isEditing ? 'تعديل السعر' : 'إضافة سعر'}
        </button>
      </div>

      <table className="min-w-full border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">الصنف</th>
            <th className="border border-gray-300 p-2">الفئة</th>
            <th className="border border-gray-300 p-2">السعر</th>
            <th className="border border-gray-300 p-2">البونص</th>
            <th className="border border-gray-300 p-2">الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          {prices.map((price) => (
            <tr key={price.id}>
              <td className="border border-gray-300 p-2">{products.find(p => p.id === price.productId)?.name}</td>
              <td className="border border-gray-300 p-2">{customerTypes.find(c => c.id === price.customerTypeId)?.name}</td>
              <td className="border border-gray-300 p-2">{price.price}</td>
              <td className="border border-gray-300 p-2">{price.bonus}</td>
              <td className="border border-gray-300 p-2">
                <button
                  onClick={() => handleEditClick(price)}
                  className="bg-yellow-500 text-white py-1 px-2 rounded hover:bg-yellow-600 mr-2"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDeletePrice(price.id)}
                  className="bg-red-500 text-white py-1 px-2 rounded hover:bg-red-600"
                >
                  حذف
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}