import { useState, useEffect } from 'react';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

// Define types for Product and NewProduct
interface Product {
  id: number;
  name: string;
  nameEn?: string;
  scientificName: string;
  scientificNameEn?: string;
  package: string;
  cartonQuantity?: number;
  expiryDate?: string;
  available: boolean;
  imageUrl?: string;
}

interface NewProduct {
  name: string;
  nameEn: string;
  scientificName: string;
  scientificNameEn: string;
  package: string;
  cartonQuantity: number;
  expiryDate: string;
  available: boolean;
  image: File | null;
}

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState<NewProduct>({
    name: '',
    nameEn: '',
    scientificName: '',
    scientificNameEn: '',
    package: '',
    cartonQuantity: 0, // عدد العبوات بالكرتون
    expiryDate: '', // تاريخ انتهاء الصنف
    available: true,
    image: null,
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      const response = await axios.get('/api/products');
      setProducts(response.data);
    }
    fetchProducts();
  }, []);

  const handleAddProduct = async () => {
    const formData = new FormData();
    formData.append('name', newProduct.name);
    formData.append('nameEn', newProduct.nameEn);
    formData.append('scientificName', newProduct.scientificName);
    formData.append('scientificNameEn', newProduct.scientificNameEn);
    formData.append('package', newProduct.package);
    formData.append('cartonQuantity', newProduct.cartonQuantity.toString());
    formData.append('expiryDate', newProduct.expiryDate);
    formData.append('available', newProduct.available.toString());
    if (newProduct.image) {
      formData.append('image', newProduct.image);
    } else {
      console.log('No image selected, proceeding without image.');
    }

    try {
      const response = await axios.post('/api/products', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setProducts([...products, response.data]);
      setNewProduct({ name: '', nameEn: '', scientificName: '', scientificNameEn: '', package: '', cartonQuantity: 0, expiryDate: '', available: true, image: null });
    } catch (error) {
      console.error('Failed to add product:', error);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await axios.delete('/api/products', { data: { id } });
      setProducts(products.filter((product) => product.id !== id));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const handleEditProduct = async (updatedProduct: Product) => {
    try {
      const response = await axios.put('/api/products', updatedProduct);
      setProducts(products.map((product) => (product.id === updatedProduct.id ? response.data : product)));
    } catch (error) {
      console.error('Failed to edit product:', error);
    }
  };

  const handleEditClick = (product: Product) => {
    setNewProduct({
      name: product.name,
      nameEn: product.nameEn || '',
      scientificName: product.scientificName,
      scientificNameEn: product.scientificNameEn || '',
      package: product.package,
      cartonQuantity: product.cartonQuantity || 0,
      expiryDate: product.expiryDate || '',
      available: product.available,
      image: null, // Image editing is not handled here
    });
    setIsEditing(true);
    setEditingProductId(product.id);
  };

  const handleSaveProduct = async () => {
    const formData = new FormData();
    formData.append('name', newProduct.name);
    formData.append('nameEn', newProduct.nameEn);
    formData.append('scientificName', newProduct.scientificName);
    formData.append('scientificNameEn', newProduct.scientificNameEn);
    formData.append('package', newProduct.package);
    formData.append('cartonQuantity', newProduct.cartonQuantity.toString());
    formData.append('expiryDate', newProduct.expiryDate);
    formData.append('available', newProduct.available.toString());
    if (newProduct.image) {
      formData.append('image', newProduct.image);
    }

    try {
      if (isEditing) {
        // Update existing product
        if (editingProductId !== null) {
          formData.append('id', editingProductId.toString());
          const response = await axios.put('/api/products', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
          alert('تم تعديل الصنف بنجاح!');
          setProducts(products.map((product) => (product.id === editingProductId ? response.data : product)));
        }
      } else {
        // Add new product
        const response = await axios.post('/api/products', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        alert('تمت إضافة الصنف بنجاح!');
        setProducts([...products, response.data]);
      }
      setNewProduct({ name: '', nameEn: '', scientificName: '', scientificNameEn: '', package: '', cartonQuantity: 0, expiryDate: '', available: true, image: null });
      setIsEditing(false);
      setEditingProductId(null);
    } catch (error) {
      console.error('Failed to save product:', error);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">إدارة الأصناف</h1>

      <div className="mb-4">
        <input
          type="text"
          placeholder="الاسم التجاري"
          value={newProduct.name}
          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="text"
          placeholder="الاسم التجاري (بالإنجليزية)"
          value={newProduct.nameEn}
          onChange={(e) => setNewProduct({ ...newProduct, nameEn: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="text"
          placeholder="التركيبة العلمية"
          value={newProduct.scientificName}
          onChange={(e) => setNewProduct({ ...newProduct, scientificName: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="text"
          placeholder="التركيبة العلمية (بالإنجليزية)"
          value={newProduct.scientificNameEn}
          onChange={(e) => setNewProduct({ ...newProduct, scientificNameEn: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="text"
          placeholder="شكل العبوة"
          value={newProduct.package}
          onChange={(e) => setNewProduct({ ...newProduct, package: e.target.value })}
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="number"
          placeholder="عدد العبوات بالكرتون"
          value={newProduct.cartonQuantity}
          onChange={(e) => setNewProduct({ ...newProduct, cartonQuantity: parseInt(e.target.value) })}
          className="border p-2 rounded w-full mb-2"
        />
        <DatePicker
          selected={newProduct.expiryDate ? new Date(newProduct.expiryDate) : null}
          onChange={(date) => setNewProduct({ ...newProduct, expiryDate: date ? date.toISOString() : '' })}
          dateFormat="MMMM d, yyyy"
          placeholderText="اختر تاريخ انتهاء الصنف"
          className="border p-2 rounded w-full mb-2"
          showYearDropdown
          showMonthDropdown
          dropdownMode="select"
        />
        <input
          type="file"
          onChange={(e) => {
            const files = e.target.files;
            setNewProduct({ ...newProduct, image: files && files[0] ? files[0] : null });
          }}
          className="border p-2 rounded w-full mb-2"
        />
        <label className="flex items-center mb-2">
          <input
            type="checkbox"
            checked={newProduct.available}
            onChange={(e) => setNewProduct({ ...newProduct, available: e.target.checked })}
            className="mr-2"
          />
          متوفر
        </label>
        <button
          onClick={handleSaveProduct}
          className="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
        >
          {isEditing ? 'حفظ التعديلات' : 'إضافة صنف'}
        </button>
      </div>

      <table className="table-auto w-full border-collapse border border-gray-200">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">الاسم التجاري</th>
            <th className="border border-gray-300 p-2">الاسم التجاري (بالإنجليزية)</th>
            <th className="border border-gray-300 p-2">التركيبة العلمية</th>
            <th className="border border-gray-300 p-2">التركيبة العلمية (بالإنجليزية)</th>
            <th className="border border-gray-300 p-2">شكل العبوة</th>
            <th className="border border-gray-300 p-2">عدد العبوات بالكرتون</th>
            <th className="border border-gray-300 p-2">تاريخ انتهاء الصنف</th>
            <th className="border border-gray-300 p-2">متوفر</th>
            <th className="border border-gray-300 p-2">الصورة</th>
            <th className="border border-gray-300 p-2">الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id}>
              <td className="border border-gray-300 p-2">{product.name}</td>
              <td className="border border-gray-300 p-2">{product.nameEn}</td>
              <td className="border border-gray-300 p-2">{product.scientificName}</td>
              <td className="border border-gray-300 p-2">{product.scientificNameEn}</td>
              <td className="border border-gray-300 p-2">{product.package}</td>
              <td className="border border-gray-300 p-2">{product.cartonQuantity}</td>
              <td className="border border-gray-300 p-2">{product.expiryDate}</td>
              <td className="border border-gray-300 p-2">{product.available ? '✓' : '✕'}</td>
              <td className="border border-gray-300 p-2">
                {product.imageUrl && <img src={product.imageUrl} alt={product.name} className="w-24 h-24 object-contain" />}
              </td>
              <td className="border border-gray-300 p-2">
                <button
                  onClick={() => handleEditClick(product)}
                  className="bg-yellow-500 text-white py-1 px-2 rounded hover:bg-yellow-600 mr-2"
                >
                  تعديل
                </button>
                <button
                  onClick={() => handleDeleteProduct(product.id)}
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