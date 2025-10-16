import joblib
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel
import os
from fastapi.middleware.cors import CORSMiddleware

# Inisialisasi aplikasi FastAPI
app = FastAPI()

# Konfigurasi CORS
origins = [
    "http://localhost:3000", # Alamat frontend Next.js
    "http://localhost",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Muat model yang sudah dilatih
# Pastikan file model ada di direktori yang sama atau sediakan path yang benar
model_path = 'model_harga_rumah_rf_baru.joblib'
if os.path.exists(model_path):
    model = joblib.load(model_path)
else:
    # Jika model tidak ditemukan, aplikasi tidak akan bisa melakukan prediksi
    # Anda bisa menangani ini dengan lebih baik, misal dengan logging atau error state
    model = None 
    print(f"Error: Model file not found at {model_path}")

# Daftar lengkap fitur kecamatan dari analisis model
KECAMATAN_FEATURES = [
    'kecamatan_Bambanglipuro', 'kecamatan_Banguntapan', 'kecamatan_Bantul', 'kecamatan_Berbah',
    'kecamatan_Caturtunggal', 'kecamatan_Cebongan', 'kecamatan_Condong Catur', 'kecamatan_Danurejan',
    'kecamatan_Demangan', 'kecamatan_Depok', 'kecamatan_Gamping', 'kecamatan_Gedong Tengen',
    'kecamatan_Godean', 'kecamatan_Gondokusuman', 'kecamatan_Gondomanan', 'kecamatan_Imogiri',
    'kecamatan_Jetis', 'kecamatan_Jombor', 'kecamatan_Kalasan', 'kecamatan_Kaliurang',
    'kecamatan_Kasihan', 'kecamatan_Kotagede', 'kecamatan_Kraton', 'kecamatan_Kulonprogo',
    'kecamatan_Maguwoharjo', 'kecamatan_Mantrijeron', 'kecamatan_Mergangsan', 'kecamatan_Mlati',
    'kecamatan_Moyudan', 'kecamatan_Ngaglik', 'kecamatan_Ngemplak', 'kecamatan_Nologaten',
    'kecamatan_Pajangan', 'kecamatan_Pakem', 'kecamatan_Pandak', 'kecamatan_Piyungan',
    'kecamatan_Playen', 'kecamatan_Plered', 'kecamatan_Pogung', 'kecamatan_Prambanan',
    'kecamatan_Purwomartani', 'kecamatan_Sayegan', 'kecamatan_Sedayu', 'kecamatan_Sekip',
    'kecamatan_Sentolo', 'kecamatan_Seturan', 'kecamatan_Sewon', 'kecamatan_Sidoarum',
    'kecamatan_Sleman', 'kecamatan_Tegalrejo', 'kecamatan_Tempel', 'kecamatan_Turi',
    'kecamatan_Umbulharjo', 'kecamatan_Wates', 'kecamatan_Wirobrajan', 'kecamatan_Wonosari'
]

# Definisikan struktur data untuk input dari frontend
class HouseFeatures(BaseModel):
    bed: int
    bath: int
    carport: int
    surface_area: float
    building_area: float
    kecamatan: str # Input kecamatan sebagai string biasa

@app.get("/")
def read_root():
    return {"message": "Welcome to the House Price Prediction API"}

@app.post("/predict")
def predict_price(features: HouseFeatures):
    if model is None:
        return {"error": "Model is not loaded."}

    # Buat array fitur numerik
    numeric_features = np.array([[features.bed, features.bath, features.carport, features.surface_area, features.building_area]])

    # Lakukan One-Hot Encoding untuk fitur kecamatan
    kecamatan_one_hot = np.zeros((1, len(KECAMATAN_FEATURES)))
    try:
        # Cari index dari kecamatan yang dipilih
        kecamatan_index = KECAMATAN_FEATURES.index(f"kecamatan_{features.kecamatan}")
        kecamatan_one_hot[0, kecamatan_index] = 1
    except ValueError:
        # Jika kecamatan dari input tidak ada di daftar, kembalikan error
        return {"error": f"Kecamatan '{features.kecamatan}' is not a valid value."}

    # Gabungkan fitur numerik dan kategorikal
    all_features = np.concatenate([numeric_features, kecamatan_one_hot], axis=1)

    # Lakukan prediksi
    prediction = model.predict(all_features)

    # Kembalikan hasil prediksi dalam format JSON
    return {"predicted_price": prediction[0]}

# Untuk menjalankan server secara lokal:
# uvicorn main:app --reload
