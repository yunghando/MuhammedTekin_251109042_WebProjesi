const mongoose = require('mongoose');

// 1. KULLANICI ŞEMASI
const mKullaniciSemasi = new mongoose.Schema({
    m_eposta: { type: String, required: true, unique: true },
    m_sifre: { type: String, required: true }
});

// 2. KURS KATEGORİLERİ ŞEMASI
const mKategoriSemasi = new mongoose.Schema({
    m_kategori_adi: { type: String, required: true }
});

// 3. ONLINE KURS ŞEMASI
const mKursSemasi = new mongoose.Schema({
    m_kurs_adi: { type: String, required: true },
    m_fiyat: { type: Number, required: true },
    m_egitmen: { type: mongoose.Schema.Types.ObjectId, ref: '251109042_Kullanici' },
    m_kategori: { type: mongoose.Schema.Types.ObjectId, ref: '251109042_Kategori' }
});

// Hocanın istediği tam öğrenci numarası ön ekli model tanımlamaları (Şart B)
const mKullanici = mongoose.model('251109042_Kullanici', mKullaniciSemasi);
const mKategori = mongoose.model('251109042_Kategori', mKategoriSemasi);
const mKurs = mongoose.model('251109042_Kurs', mKursSemasi);

module.exports = { mKullanici, mKategori, mKurs };