import './globals.css';

export const metadata = {
  title: 'Sistema de Gestión - Login',
  description: 'Sistema seguro con autenticación y gestión de datos encriptados',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="text-black-important">
        {children}
      </body>
    </html>
  );
}