import {sb} from '@/lib/store';
// يضغط الصورة (حد أقصى 1000px، WebP) ثم يرفعها إلى Supabase Storage ويعيد الرابط
export async function uploadImage(file){
 const bmp=await createImageBitmap(file),k=Math.min(1,1000/Math.max(bmp.width,bmp.height));
 const c=document.createElement('canvas');c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);
 c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,'image/webp',0.8));
 const path=`products/${crypto.randomUUID()}.webp`;
 const {error}=await sb.storage.from('product-images').upload(path,blob,{contentType:'image/webp'});
 if(error)throw error;
 return sb.storage.from('product-images').getPublicUrl(path).data.publicUrl;
}
