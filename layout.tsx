import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'مسیر ریاضی | ماجراجویی سه‌بعدی ریاضی',
  description: 'یادگیری ریاضی پایه‌های هفتم تا نهم با درس‌های فارسی، تمرین و آزمایشگاه تعاملی سه‌بعدی.',
  lang: 'fa',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
