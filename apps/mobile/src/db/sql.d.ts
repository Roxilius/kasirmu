// Migrasi Drizzle diimpor sebagai string oleh babel-plugin-inline-import
// (lihat babel.config.js + metro sourceExts "sql"). Deklarasi agar TS mengenalinya.
declare module "*.sql" {
  const content: string;
  export default content;
}
