"use client";

import { useState, FormEvent } from 'react';

// Daftar kecamatan diekstrak dari backend, tanpa prefix 'kecamatan_'
const KECAMATAN_LIST = [
    'Bambanglipuro', 'Banguntapan', 'Bantul', 'Berbah',
    'Caturtunggal', 'Cebongan', 'Condong Catur', 'Danurejan',
    'Demangan', 'Depok', 'Gamping', 'Gedong Tengen',
    'Godean', 'Gondokusuman', 'Gondomanan', 'Imogiri',
    'Jetis', 'Jombor', 'Kalasan', 'Kaliurang',
    'Kasihan', 'Kotagede', 'Kraton', 'Kulonprogo',
    'Maguwoharjo', 'Mantrijeron', 'Mergangsan', 'Mlati',
    'Moyudan', 'Ngaglik', 'Ngemplak', 'Nologaten',
    'Pajangan', 'Pakem', 'Pandak', 'Piyungan',
    'Playen', 'Plered', 'Pogung', 'Prambanan',
    'Purwomartani', 'Sayegan', 'Sedayu', 'Sekip',
    'Sentolo', 'Seturan', 'Sewon', 'Sidoarum',
    'Sleman', 'Tegalrejo', 'Tempel', 'Turi',
    'Umbulharjo', 'Wates', 'Wirobrajan', 'Wonosari'
];

export default function Home() {
  // State untuk setiap input form
  const [bed, setBed] = useState('3');
  const [bath, setBath] = useState('2');
  const [carport, setCarport] = useState('1');
  const [surfaceArea, setSurfaceArea] = useState('100');
  const [buildingArea, setBuildingArea] = useState('80');
  const [kecamatan, setKecamatan] = useState(KECAMATAN_LIST[0]);

  // State untuk hasil prediksi, loading, dan error
  const [prediction, setPrediction] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fungsi untuk format angka ke format Rupiah
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setPrediction(null);

    try {
      // URL ke API backend FastAPI. Ganti jika port-nya berbeda.
      const apiUrl = 'http://127.0.0.1:8000/predict';
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bed: parseInt(bed),
          bath: parseInt(bath),
          carport: parseInt(carport),
          surface_area: parseFloat(surfaceArea),
          building_area: parseFloat(buildingArea),
          kecamatan: kecamatan,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Something went wrong');
      }

      const result = await response.json();
      setPrediction(result.predicted_price);

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Prediksi Harga Rumah</h1>
          <p className="text-gray-400 mt-2">Masukkan detail properti di Yogyakarta</p>
          <p className="text-sm text-gray-500 mt-4 italic max-w-md mx-auto">
            Disclaimer: Prediksi ini adalah estimasi berdasarkan model Machine Learning dengan akurasi ~80% dan hanya boleh digunakan sebagai referensi.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-800 p-6 sm:p-8 rounded-xl shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Input Fields */}
            <InputField label="Kamar Tidur" value={bed} onChange={setBed} type="number" min={0} />
            <InputField label="Kamar Mandi" value={bath} onChange={setBath} type="number" min={0} />
            <InputField label="Carport" value={carport} onChange={setCarport} type="number" min={0} max={5} />
            <InputField label="Luas Tanah (m²)" value={surfaceArea} onChange={setSurfaceArea} type="number" min={0} />
            <InputField label="Luas Bangunan (m²)" value={buildingArea} onChange={setBuildingArea} type="number" min={0} />
            
            {/* Dropdown Kecamatan */}
            <div className="md:col-span-2">
              <label htmlFor="kecamatan" className="block text-sm font-medium text-gray-300 mb-2">Kecamatan</label>
              <select
                id="kecamatan"
                value={kecamatan}
                onChange={(e) => setKecamatan(e.target.value)}
                className="w-full bg-gray-700 border-gray-600 text-white rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              >
                {KECAMATAN_LIST.map(item => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-8">
            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 disabled:bg-gray-500 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Memprediksi...
                </>
              ) : 'Prediksi Harga'}
            </button>
          </div>
        </form>

        {/* Prediction Result */}
        {prediction !== null && (
          <div className="mt-8 bg-gray-800 p-6 rounded-xl shadow-2xl text-center animate-fade-in">
            <p className="text-gray-400 text-lg">Prediksi Harga Rumah:</p>
            <p className="text-3xl sm:text-4xl font-bold text-green-400 mt-2">
              {formatCurrency(prediction)}
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mt-8 bg-red-900 border border-red-700 text-red-200 p-4 rounded-xl text-center animate-fade-in">
            <p className="font-bold">Error</p>
            <p>{error}</p>
          </div>
        )}
      </div>
    </main>
  );
}

// Helper component for input fields to reduce repetition
const InputField = ({ label, value, onChange, type = 'text', min, max }: { label: string, value: string, onChange: (val: string) => void, type?: string, min?: number, max?: number }) => (
  <div>
    <label htmlFor={label} className="block text-sm font-medium text-gray-300 mb-2">{label}</label>
    <input 
      type={type} 
      id={label} 
      value={value}
      onChange={(e) => onChange(e.target.value)}
      min={min}
      max={max}
      className="w-full bg-gray-700 border-gray-600 text-white rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
      required
    />
  </div>
);