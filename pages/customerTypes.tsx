
import { useState, useEffect } from 'react';
import axios from 'axios';

interface CustomerType {
  id: number;
  name: string;
}

export default function CustomerTypes() {
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [newCustomerType, setNewCustomerType] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingTypeId, setEditingTypeId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchCustomerTypes() {
      const response = await axios.get('/api/customerTypes');
      setCustomerTypes(response.data);
    }
    fetchCustomerTypes();
  }, []);

  const handleEditClick = (type: CustomerType) => {
    setNewCustomerType(type.name);
    setIsEditing(true);
    setEditingTypeId(type.id);
  };

  const handleSaveCustomerType = async () => {
    try {
      if (isEditing) {
        // Update existing customer type
        const response = await axios.put('/api/customerTypes', { id: editingTypeId, name: newCustomerType });
        alert('تم تعديل الفئة بنجاح!');
        setCustomerTypes(customerTypes.map((type) => (type.id === editingTypeId ? response.data : type)));
      } else {
        // Add new customer type
        const response = await axios.post('/api/customerTypes', { name: newCustomerType });
        alert('تمت إضافة الفئة بنجاح!');
        setCustomerTypes([...customerTypes, response.data]);
      }
      setNewCustomerType('');
      setIsEditing(false);
      setEditingTypeId(null);
    } catch (error) {
      console.error('Failed to save customer type:', error);
    }
  };

  const handleDeleteCustomerType = async (id: number) => {
    try {
      await axios.delete('/api/customerTypes', { data: { id } });
      setCustomerTypes(customerTypes.filter((type) => type.id !== id));
    } catch (error) {
      console.error('Failed to delete customer type:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">إدارة الفئات</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="اسم الفئة"
          value={newCustomerType}
          onChange={(e) => setNewCustomerType(e.target.value)}
          className="border p-2 rounded w-full mb-2"
        />
        <button
          onClick={handleSaveCustomerType}
          className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
        >
          {isEditing ? 'تعديل الفئة' : 'إضافة فئة'}
        </button>
      </div>

      <table className="table-auto w-full border-collapse border border-gray-200">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">اسم الفئة</th>
          </tr>
        </thead>
        <tbody>
          {customerTypes.map((type) => (
            <tr key={type.id}>
              <td className="border border-gray-300 p-2">{type.name}</td>
              <td className="border border-gray-300 p-2">
                <button
                  onClick={() => handleEditClick(type)}
                  className="bg-yellow-500 text-white py-1 px-2 rounded hover:bg-yellow-600 mr-2"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDeleteCustomerType(type.id)}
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