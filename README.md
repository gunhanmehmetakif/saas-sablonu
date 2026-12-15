# saas-sablonu

Temel hazır, sen ürününe odaklan: giriş, roller ve yönetim paneli hazır gelen full-stack SaaS başlangıç şablonu. Repoyu alırsın, yalnız kendi modüllerini yazarsın.

![React 19](https://img.shields.io/badge/React-19-61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-blue) ![Express](https://img.shields.io/badge/Express-4-black) ![Prisma](https://img.shields.io/badge/Prisma-5-2D3748) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1) ![Lisans MIT](https://img.shields.io/badge/Lisans-MIT-green)

![saas-sablonu: Temel hazır. Sen ürününe odaklan.](docs/vitrin/anim-temel-hazir.gif)

## Neden

Her yeni SaaS projesi aynı parçalarla başlar: giriş ve oturum yenileme, roller, kullanıcıları yöneten bir panel, profil ve şifre ayarları, doğrulama, hata yönetimi, telefona uyan bir yerleşim. Bunlar her seferinde baştan yazılınca asıl ürüne günler sonra gelinir.

saas-sablonu bu temeli hazır verir. Repoyu kendi projen olarak alırsın, adını ve rengini değiştirirsin, sonra yalnız ürününe özgü modülleri (fatura, sipariş, randevu ne ise) aynı klasör düzeniyle eklersin.

Bu şablonun üstüne kurulmuş gerçek bir uygulama: [yardim-takip-sistemi](https://github.com/gunhanmehmetakif/yardim-takip-sistemi). Aynı temel, dernekler için ihtiyaç sahibi, yardım ve saha ziyareti modülleriyle büyütülmüş.

## Kutudan çıkanlar

![Kutudan çıkanlar ve senin yazacağın](docs/vitrin/02-hazir-gelenler.png)

- E-posta ve şifreyle giriş, bcrypt ile saklanan şifreler
- JWT oturumu: 15 dakikalık erişim belirteci, 7 günlük yenileme belirteci, her yenilemede belirteç değişir
- Üç rol (Kullanıcı, Admin, Süper Admin) ve rol kontrollü rotalar
- Süper admin paneli: kullanıcı arama, rol ve durum filtresi, sayfalama, oluşturma, düzenleme, aktif/pasif, silme
- Ayarlar: profil bilgileri ve şifre değiştirme
- zod ile istek doğrulama, merkezi hata yönetimi, istek sınırı (15 dakikada 100 istek)
- Özellik bazlı klasör yapısı; backend'de her modül controller, service, route ve schema dosyalarından oluşur
- shadcn/ui bileşenleri, telefonda açılır menü

### Kullanımda

Giriş, süper admin özeti, kullanıcı arama, durum filtresi ve yeni kullanıcı oluşturma; uygulamanın kendisinden, uydurma veriyle kaydedildi.

![Gerçek kullanım: giriş, arama, filtre, kullanıcı oluşturma](docs/vitrin/anim-kullanim.gif)

## Yeni modül 4 adımda

![Yeni modül 4 adımda: fatura örneği](docs/vitrin/anim-yeni-modul.gif)

1. `backend/src/modules/<modül>/` altına `controller.ts`, `service.ts`, `route.ts`, `schema.ts` ekle (mevcut `users` modülü örnek olarak kopyalanabilir). Tablo gerekiyorsa `backend/prisma/schema.prisma`'ya model ekleyip `npm run prisma:migrate` çalıştır.
2. `backend/src/routes/index.ts` içinde `router.use('/<modül>', ...)` ile kaydet; rol gerekiyorsa `authenticate` ve `authorize(...)` ara katmanlarını kullan.
3. Ekranı `frontend/src/features/<modül>/` altında yaz; API çağrıları için `services/api.ts` içindeki Axios örneği belirteci kendisi ekler ve yeniler.
4. Sayfayı `frontend/src/app/router.tsx` içine ekle, menüde görünmesi için `frontend/src/components/shared/layouts/MainLayout.tsx` içindeki menü listesine bir satır yaz.

## Hazır gelen ekranlar

![Hazır gelen ekranlar: masaüstü ve telefon](docs/vitrin/04-hazir-ekranlar.png)

<details>
<summary>Bütün ekran görüntüleri</summary>

Görüntülerdeki kişiler ve e-posta adresleri uydurmadır.

| | |
|---|---|
| ![Giriş](docs/screenshots/01-giris.png) | ![Kullanıcı paneli](docs/screenshots/02-panel.png) |
| ![Süper admin özeti](docs/screenshots/03-super-admin-ozet.png) | ![Kullanıcılar](docs/screenshots/04-kullanicilar.png) |
| ![Kullanıcı ekle](docs/screenshots/05-kullanici-ekle.png) | ![Ayarlar](docs/screenshots/06-ayarlar.png) |
| ![404 sayfası](docs/screenshots/07-404.png) | ![Telefonda giriş](docs/screenshots/08-mobil-giris.png) |
| ![Telefonda panel](docs/screenshots/09-mobil-panel.png) | ![Telefonda kullanıcılar](docs/screenshots/10-mobil-kullanicilar.png) |

</details>

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Arayüz | React 19, Vite, TypeScript, Tailwind CSS 4, shadcn/ui, TanStack Query, React Hook Form |
| API | Node.js, Express 4, TypeScript, zod, express-rate-limit |
| Veri | Prisma 5, PostgreSQL |
| Oturum | JWT (erişim + yenileme belirteci) |

## Kurulum

Gereksinimler: Node.js 20 veya üstü, PostgreSQL 14 veya üstü.

PostgreSQL kurulu değilse Docker ile:

```bash
docker run -d --name saas-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=saas_db -p 5432:5432 postgres:16-alpine
```

Bağımlılıklar ve ortam dosyaları:

```bash
cd backend && npm install && cp .env.example .env
cd ../frontend && npm install && cp .env.example .env
```

`backend/.env` içinde en az şunları düzenleyin:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/saas_db"
JWT_SECRET=uzun-ve-rastgele-bir-deger
JWT_REFRESH_SECRET=baska-uzun-ve-rastgele-bir-deger
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

`frontend/.env` içindeki `VITE_API_URL`, backend adresini göstermeli (varsayılan `http://localhost:3000/api`).

Veritabanı tabloları:

```bash
cd backend
npx prisma migrate deploy
```

İlk süper admin hesabı (e-posta ve şifreyi kendinize göre değiştirin):

```bash
cd backend
node -e "const {PrismaClient}=require('@prisma/client');const b=require('bcryptjs');new PrismaClient().user.create({data:{email:'yonetici@ornek.com',name:'Yönetici',role:'SUPER_ADMIN',password:b.hashSync('Degistir123',10)}}).then(()=>process.exit())"
```

Çalıştırma (iki ayrı terminal):

```bash
cd backend && npm run dev     # http://localhost:3000
cd frontend && npm run dev    # http://localhost:5173
```

Açık kayıt bilerek kapalıdır: kullanıcıları süper admin oluşturur. Kayıt için backend'de `registerHandler` ve frontend'de `RegisterPage` hazır durur; açmak isterseniz route'a bağlamanız yeterli.

## Kendi projene uyarlama

1. `frontend/src/components/shared/layouts/MainLayout.tsx` içindeki "SaaS App" adını kendi ürün adınla değiştir.
2. `frontend/src/features/dashboard/DashboardPage.tsx` içindeki metrik kartlarını kendi verinle doldur (şablonda "—" olarak boş gelir).
3. Yeni shadcn/ui bileşeni gerekirse: `cd frontend && npx shadcn@latest add <bileşen>`.
4. Modüllerini "Yeni modül 4 adımda" bölümündeki gibi ekle.

## Komutlar

| Klasör | Komut | Ne yapar |
|---|---|---|
| backend | `npm run dev` | Geliştirme sunucusu (değişiklikte yeniden başlar) |
| backend | `npm run build` / `npm start` | Derleme ve derlenmiş sürümü çalıştırma |
| backend | `npm run prisma:migrate` | Şema değişikliğinden yeni migration |
| backend | `npm run prisma:studio` | Veritabanını tarayıcıda görme |
| frontend | `npm run dev` | Vite geliştirme sunucusu |
| frontend | `npm run build` | Üretim derlemesi (`frontend/dist`) |

## API

| Yöntem | Uç nokta | Yetki | Açıklama |
|---|---|---|---|
| POST | `/api/auth/login` | — | Giriş |
| POST | `/api/auth/refresh` | — | Belirteç yenileme |
| POST | `/api/auth/logout` | — | Çıkış |
| GET | `/api/users/me` | Giriş | Kendi profili |
| PATCH | `/api/users/me` | Giriş | Profil güncelleme |
| PATCH | `/api/users/me/password` | Giriş | Şifre değiştirme |
| GET | `/api/super-admin/users` | Süper Admin | Kullanıcı listesi (arama, rol, durum, sayfa) |
| POST | `/api/super-admin/users` | Süper Admin | Kullanıcı oluşturma |
| PATCH | `/api/super-admin/users/:id` | Süper Admin | Kullanıcı düzenleme |
| PATCH | `/api/super-admin/users/:id/activate` | Süper Admin | Aktif/pasif |
| DELETE | `/api/super-admin/users/:id` | Süper Admin | Kullanıcı silme |
| GET | `/health` | — | Sağlık kontrolü |

## Proje yapısı

```
backend/
  prisma/schema.prisma      Veritabanı şeması
  src/
    modules/                auth, users, super-admin (controller, service, route, schema)
    middlewares/            auth (rol kontrolü), errorHandler
    routes/index.ts         Merkezi route kaydı
frontend/
  src/
    app/router.tsx          Sayfa yönlendirmeleri
    features/               auth, dashboard, settings, super-admin, errors
    components/shared/      Yerleşimler, menü, modal, bildirim
    services/api.ts         Axios örneği, belirteç yenileme
```

## Lisans

[MIT](LICENSE)
