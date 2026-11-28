'use client';
import Crud from '@/components/admin/Crud';
export default function P(){return <Crud title="جداول المقاسات" table="size_guides" order="name" asc fields={[{k:'name',label:'الاسم',req:true},{k:'rows',label:'الصفوف JSON مثل [{"المقاس":"S","الصدر":"90"},{"المقاس":"M","الصدر":"96"}]',type:'json',def:'[]'}]}/>}
