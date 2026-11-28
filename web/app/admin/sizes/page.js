'use client';
import Crud from '@/components/admin/Crud';
export default function P(){return <Crud note="جدول المقاسات يظهر للعميل في صفحة المنتج داخل زر «جدول المقاسات» ليعرف مقاسه بدقة (الصدر، الطول...). أنشئ جدولًا لكل نوع من المنتجات (تيشيرتات، بناطيل...) ثم اربطه بالمنتج من خانة «جدول المقاسات» عند إضافة المنتج." title="جداول المقاسات" table="size_guides" order="name" asc fields={[{k:'name',label:'الاسم',req:true},{k:'rows',label:'الصفوف JSON مثل [{"المقاس":"S","الصدر":"90"},{"المقاس":"M","الصدر":"96"}]',type:'json',def:'[]'}]}/>}
