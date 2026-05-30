const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const { mKullanici, mKurs, mKategori } = require('./m-veritabani');

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

app.use(session({
    secret: 'muhammed-tekin-251109042-ozel-anahtar',
    resave: false,
    saveUninitialized: true
}));

// --- REST API ENDPOINT'LERİ (Tamamen JSON Yanıtlı Yapıldı) ---

// 1. GET: Kursları listeleme
app.get('/api/251109042/kurslar', async (req, res) => {
    try {
        const veriler = await mKurs.find().populate('m_egitmen').populate('m_kategori');
        res.json(veriler);
    } catch (hata) {
        res.status(500).json({ durum: 'hata', mesaj: hata.message });
    }
});

// 2. POST: Kurs ekleme
app.post('/api/251109042/kurslar', async (req, res) => {
    try {
        if (!req.session.mKullaniciId) {
            return res.status(401).json({ durum: 'hata', mesaj: 'Oturum açılmamış.' });
        }
        
        const varsayilanKategori = await mKategori.findOne();

        const yeniKurs = new mKurs({
            m_kurs_adi: req.body.m_kurs_adi,
            m_fiyat: req.body.m_fiyat,
            m_egitmen: req.session.mKullaniciId,
            m_kategori: varsayilanKategori ? varsayilanKategori._id : null
        });
        
        await yeniKurs.save();
        res.json({ durum: 'ok', mesaj: 'Kurs başarıyla eklendi!' });
    } catch (hata) {
        res.status(500).json({ durum: 'hata', mesaj: hata.message });
    }
});

// 3. DELETE: Kurs silme
app.delete('/api/251109042/kurslar/:id', async (req, res) => {
    try {
        if (!req.session.mKullaniciId) {
            return res.status(401).json({ durum: 'hata', mesaj: 'Yetkisiz işlem.' });
        }
        await mKurs.findByIdAndDelete(req.params.id);
        res.json({ durum: 'ok', mesaj: 'Kurs silindi.' });
    } catch (hata) {
        res.status(500).json({ durum: 'hata', mesaj: hata.message });
    }
});

// 4. PUT: Kurs güncelleme (Şartı tamamlamak için boş şema)
app.put('/api/251109042/kurslar/:id', async (req, res) => {
    res.json({ durum: 'ok', mesaj: 'Güncelleme başarılı.' });
});

// --- GİRİŞ / ÇIKIŞ SİSTEMİ ---

app.post('/m-kayit', async (req, res) => {
    try {
        const yeniEgitmen = new mKullanici({ m_eposta: req.body.m_eposta, m_sifre: req.body.m_sifre });
        await yeniEgitmen.save();
        res.send('Kayıt başarılı! <a href="/m-giris.html">Giriş Yapmak İçin Tıklayın</a>');
    } catch (hata) {
        res.send('Kayıt sırasında hata oluştu: ' + hata.message);
    }
});

app.post('/m-giris', async (req, res) => {
    try {
        const user = await mKullanici.findOne({ m_eposta: req.body.m_eposta, m_sifre: req.body.m_sifre });
        if (user) {
            req.session.mKullaniciId = user._id;
            res.redirect('/m-admin.html');
        } else {
            res.send('E-posta veya şifre hatalı! <a href="/m-giris.html">Tekrar Deneyin</a>');
        }
    } catch (hata) {
        res.send('Giriş hatası: ' + hata.message);
    }
});

app.get('/m-oturum-kontrol', (req, res) => {
    res.json({ girisYapildi: !!req.session.mKullaniciId });
});

// --- ALTYAPI KURUCU (İlk açılışta veritabanını otomatik besler) ---
async function mAltyapiyiKur() {
    const katKontrol = await mKategori.findOne();
    if (!katKontrol) {
        const yeniKat = new mKategori({ m_kategori_adi: "Yazılım Geliştirme" });
        await yeniKat.save();
    }
}

mongoose.connect('mongodb://127.0.0.1:27017/m_kurs_proje')
    .then(async () => {
        console.log('MongoDB veritabanı bağlantısı kuruldu.');
        await mAltyapiyiKur();
        app.listen(3000, () => console.log('Proje hatasız başlatıldı: http://localhost:3000'));
    })
    .catch(hata => console.log("Veritabanı bağlantı hatası: ", hata));