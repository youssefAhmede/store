'use client';
import Crud from '@/components/admin/Crud';
export default function P(){return <Crud title="بنرات الصفحة الرئيسية" table="banners" order="sort_order" asc fields={[{k:'image_url',label:'الصورة',type:'image',req:true},{k:'title',label:'العنوان'},{k:'subtitle',label:'عنوان فرعي'},{k:'link',label:'الرابط (مثال: /shop/?c=men)'},{k:'sort_order',label:'الترتيب',type:'number',def:0},{k:'is_active',label:'ظاهر',type:'checkbox'}]}/>}
