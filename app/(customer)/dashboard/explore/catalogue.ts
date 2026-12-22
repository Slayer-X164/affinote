import {cache} from 'react';
import {storefront} from '@/lib/admin/store';
export const catalogue=cache(async()=>{
 const {prefs,items}=await storefront();
 return prefs.maintenance?[]:items.map(t=>({...t,originalPrice:t.st_price}));
});
