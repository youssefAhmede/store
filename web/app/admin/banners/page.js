'use client';
import Crud from '@/components/admin/Crud';
import Design from '@/components/admin/Design';
export default function P(){return <><Design/><Crud note="البنرات تظهر في أعلى الصفحة الرئيسية حسب التصميم المختار أعلاه. ارفع صورة عريضة (مثلاً 1600×600)." title="بنرات الصفحة الرئيسية" table="banners" order="sort_order" asc fields={[{k:'image_url',label:'الصورة',type:'image',req:true},{k:'title',label:'العنوان'},{k:'subtitle',label:'عنوان فرعي'},{k:'link',label:'الرابط (مثال: /shop/?c=men)'},{k:'sort_order',label:'الترتيب',type:'number',def:0},{k:'is_active',label:'ظاهر',type:'checkbox'}]}/></>}
