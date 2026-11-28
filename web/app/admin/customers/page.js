'use client';
import Crud from '@/components/admin/Crud';
export default function P(){return <Crud title="العملاء" table="admin_customers" pk="phone" order="last_order" readOnly fields={[{k:'name',label:'الاسم'},{k:'phone',label:'الهاتف'},{k:'orders',label:'عدد الطلبات'},{k:'spent',label:'إجمالي الشراء'},{k:'last_order',label:'آخر طلب'}]}/>}
