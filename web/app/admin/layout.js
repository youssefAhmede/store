import Shell from '@/components/admin/Shell';
export const metadata={title:'إدارة المتجر',robots:{index:false,follow:false}};
export default function AdminLayout({children}){return <Shell>{children}</Shell>}
