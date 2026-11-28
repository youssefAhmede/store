'use client';
import Crud from '@/components/admin/Crud';
export default function P(){return <Crud title="الأقسام" table="categories" order="sort_order" asc fields={[{k:'name',label:'الاسم',req:true},{k:'slug',label:'الرابط (إنجليزي)',req:true},{k:'image_url',label:'صورة',type:'image'},{k:'sort_order',label:'الترتيب',type:'number',def:0},{k:'is_active',label:'ظاهر',type:'checkbox'}]}/>}
