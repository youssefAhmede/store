import './globals.css';
import {StoreProvider} from '@/lib/store';
import Chrome from '@/components/Chrome';
export const metadata={title:'متجري',description:'تسوّق أحدث الملابس بسهولة'};
export default function RootLayout({children}){
 return <html lang="ar" dir="rtl"><body><StoreProvider><Chrome>{children}</Chrome></StoreProvider></body></html>}
