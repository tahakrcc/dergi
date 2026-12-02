# Rölatif Dergi

Rölatif Dergi için Next.js tabanlı, Vercel uyumlu dergi arşivi ve içerik yönetim sitesi.

## Vercel'e yükleme

1. Bu GitHub deposunu Vercel'e aktarın.
2. Vercel Marketplace üzerinden bir **Neon Postgres** veritabanı ekleyin. Entegrasyon `DATABASE_URL` veya `POSTGRES_URL` değişkenini otomatik oluşturur.
3. Project Settings → Environment Variables bölümünde `ADMIN_PASSWORD` adında güçlü bir yönetici şifresi tanımlayın.
4. Vercel Dashboard → Storage bölümünden bir **Blob** deposu oluşturup projeye bağlayın. `BLOB_READ_WRITE_TOKEN` otomatik eklenir.
5. Yeniden deploy edin.

İlk `/admin` girişinde gerekli tablolar ve örnek içerikler otomatik oluşturulur. Yönetim paneli `/admin` adresindedir.

## Yerel çalışma

```bash
cp .env.example .env.local
npm install
npm run dev
```

Veritabanı değişkeni olmadan ana sayfa örnek içerikle çalışır. Yönetim panelinde kalıcı değişiklik yapmak için Neon, PDF yüklemek için Vercel Blob bağlantısı gerekir. PDF dosyaları en fazla 50 MB olabilir.

## Komutlar

```bash
npm run dev
npm run build
npm start
```
