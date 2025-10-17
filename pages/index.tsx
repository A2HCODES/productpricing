import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import arabicFont from '../public/fonts/arabic-font-base64'; // تأكد من وجود ملف الخط بصيغة Base64

// Define types for products and customer types
interface Product {
  id: number;
  name: string;
  nameEn?: string;
  scientificName: string;
  scientificNameEn?: string;
  package: string;
  available: boolean;
  imageUrl?: string;
  cartonQuantity?: number;
  expiryDate?: string;
  prices: { customerTypeId: number; price: number; bonus: number }[];
}

interface CustomerType {
  id: number;
  name: string;
}

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true);
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>([]);
  const [selectedCustomerType, setSelectedCustomerType] = useState('');
  const [showImages, setShowImages] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [showCartonQuantity, setShowCartonQuantity] = useState(true);
  const [showExpiryDate, setShowExpiryDate] = useState(true);
  const [showAvailable, setShowAvailable] = useState(true);
  const [showPrice, setShowPrice] = useState(true);
  const [showBonus, setShowBonus] = useState(true);
  const [showAvailableOnly, setShowAvailableOnly] = useState(false);
  const [sortConfig, setSortConfig] = useState<{ key: keyof Product; direction: 'asc' | 'desc' } | null>(null);

  useEffect(() => {
    async function fetchCustomerTypes() {
      try {
        const response = await axios.get('/api/customerTypes');
        setCustomerTypes(response.data);
      } catch (error) {
        console.error('Failed to fetch customer types:', error);
      }
    }
    fetchCustomerTypes();
  }, []);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await axios.get('/api/products');
        setProducts(response.data);
      } catch (error) {
        console.error('Failed to fetch products:', error);
      }
    }
    fetchProducts();
  }, []);

  const toggleTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  useEffect(() => {
    // Apply the theme class to the HTML element
    const root = document.documentElement;
    if (isDarkTheme) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkTheme]);

  const sortedProducts = useMemo(() => {
    if (!sortConfig) return products;

    const { key, direction } = sortConfig;
    const sorted = [...products].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];
      if (aValue == null) return 1;
      if (bValue == null) return -1;
      if (aValue < bValue) return direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [products, sortConfig]);

  const handleSort = (key: keyof Product) => {
    setSortConfig((prev) => {
      if (prev?.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  return (
    <div className={isDarkTheme ? 'dark' : ''}>
      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed top-0 left-0 h-full bg-gray-800 text-white w-64 transform ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } transition-transform duration-300`}
        >
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-4 text-right w-full"
          >
            ✕
          </button>
          <nav className="p-4">
            <ul className="space-y-4">
              <li><a href="/products">إدارة الأصناف</a></li>
              <li><a href="/customerTypes">إدارة الفئات</a></li>
              <li><a href="/productPrices">إدارة الأسعار</a></li>
            </ul>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-screen bg-gray-100 dark:bg-gray-900 text-black dark:text-white">
          <header className="p-4 bg-gray-200 dark:bg-gray-800 flex justify-between items-center">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 bg-gray-300 dark:bg-gray-700 rounded"
            >
              ☰
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 bg-gray-300 dark:bg-gray-700 rounded"
            >
              {isDarkTheme ? 'الوضع الفاتح' : 'الوضع الداكن'}
            </button>
          </header>

          <main id="content-to-capture" className="p-4" style={{ direction: 'rtl' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="text-right">
                <h1 className="text-xl font-bold">محلات القاسمي</h1>
                <p className="text-sm">للأدوية والمستلزمات الطبية</p>
              </div>
              <div className="text-center">
                <img src="/images/logo.png" alt="Al-Kasimi Logo" className="mx-auto" style={{ maxWidth: '150px' }} />
                <p className="text-sm font-bold">قائمة أصناف محلات القاسمي</p>
              </div>
              <div className="text-left">
              <h2 className="text-lg font-bold">Al-Kasimi Stores</h2>
              <p className="text-sm">for Drugs & Medical Appliances</p>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="customerType" className="block mb-2">اختر فئة العملاء:</label>
              <select
                id="customerType"
                className="border p-2 rounded w-full"
                onChange={(e) => setSelectedCustomerType(e.target.value)}
              >
                <option value="">-- اختر فئة --</option>
                {customerTypes.map((type) => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="flex items-center">
                <input
                  id="showImages"
                  name="showImages"
                  type="checkbox"
                  checked={showImages}
                  onChange={() => setShowImages(!showImages)}
                  className="mr-2"
                />
                عرض الصور المصغّرة
              </label>
            </div>

            <div className="mb-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showCartonQuantity}
                  onChange={() => setShowCartonQuantity(!showCartonQuantity)}
                  className="mr-2"
                />
                عرض عمود العبوات بالكرتون
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showExpiryDate}
                  onChange={() => setShowExpiryDate(!showExpiryDate)}
                  className="mr-2"
                />
                عرض عمود تاريخ الانتهاء
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showAvailable}
                  onChange={() => setShowAvailable(!showAvailable)}
                  className="mr-2"
                />
                عرض عمود متوفر
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showPrice}
                  onChange={() => setShowPrice(!showPrice)}
                  className="mr-2"
                />
                عرض عمود السعر
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showBonus}
                  onChange={() => setShowBonus(!showBonus)}
                  className="mr-2"
                />
                عرض عمود البونص
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showAvailableOnly}
                  onChange={() => setShowAvailableOnly(!showAvailableOnly)}
                  className="mr-2"
                />
                عرض الأصناف المتوفرة فقط
              </label>
            </div>

            <table className="table-auto w-full border-collapse border border-gray-200">
              <thead>
                <tr>
                  <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('name')}>
                    الاسم التجاري (عربي/إنجليزي)
                  </th>
                  <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('scientificName')}>
                    التركيبة العلمية (عربي/إنجليزي)
                  </th>
                  <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('package')}>
                    العبوة
                  </th>
                  {showCartonQuantity && (
                    <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('cartonQuantity')}>
                      العبوات بالكرتون
                    </th>
                  )}
                  {showExpiryDate && (
                    <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('expiryDate')}>
                      تاريخ الانتهاء
                    </th>
                  )}
                  {showAvailable && (
                    <th className="border border-gray-300 p-2 cursor-pointer" onClick={() => handleSort('available')}>
                      متوفر
                    </th>
                  )}
                  {showPrice && (
                    <th className="border border-gray-300 p-2">
                      السعر
                    </th>
                  )}
                  {showBonus && (
                    <th className="border border-gray-300 p-2">
                      البونص
                    </th>
                  )}
                  {showImages && <th className="border border-gray-300 p-2">الصورة</th>}
                </tr>
              </thead>
              <tbody>
                {sortedProducts
                  .filter((product) => !showAvailableOnly || product.available)
                  .map((product) => (
                    <tr key={product.id}>
                      <td className="border border-gray-300 p-2">
                        {product.name} / {product.nameEn || 'N/A'}
                      </td>
                      <td className="border border-gray-300 p-2">
                        {product.scientificName} / {product.scientificNameEn || 'N/A'}
                      </td>
                      <td className="border border-gray-300 p-2" style={{ direction: 'ltr', textAlign: 'right' }}>{product.package}</td>
                      {showCartonQuantity && <td className="border border-gray-300 p-2">{product.cartonQuantity || 'N/A'}</td>}
                      {showExpiryDate && <td className="border border-gray-300 p-2">{product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : 'N/A'}</td>}
                      {showAvailable && <td className="border border-gray-300 p-2">{product.available ? 'نعم' : 'لا'}</td>}
                      {showPrice && <td className="border border-gray-300 p-2">
                        {product.prices.find((price) => price.customerTypeId === Number(selectedCustomerType))?.price || 'N/A'}
                      </td>}
                      {showBonus && <td className="border border-gray-300 p-2">
                        {product.prices.find((price) => price.customerTypeId === Number(selectedCustomerType))?.bonus || 'N/A'}%
                      </td>}
                      {showImages && (
                        <td className="border border-gray-300 p-2">
                          {product.imageUrl && <img src={product.imageUrl} alt={product.name} className="w-24 h-24 object-contain" />}
                        </td>
                      )}
                    </tr>
                  ))}
              </tbody>
            </table>

            <button
              onClick={() => window.print()}
              className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600"
            >
              طباعة الصفحة
            </button>

            <div className="mt-4 text-center">
              <p className="text-sm">الجمهورية اليمنية - صنعاء - شارع الشراعي خلف البنك المركزي تلفون : 273517 – فاكس : 297472 موبايل 777224705</p>
              <p className="text-sm">Republic of Yemen - Sana'a - AL-Sharaee St. Behind Central Bank Tel : 273517 – Fax : 297472</p>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
