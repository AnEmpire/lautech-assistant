import "./globals.css";

export const metadata = {
  title: "LAUTECH Study Assistant",
  description: "AI study assistant for LAUTECH students — research, assignments, and project support.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
