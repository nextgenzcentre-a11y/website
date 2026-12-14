// Vercel supplies only a coarse country code to this function. No raw IP is
// read, persisted, logged by the application or sent to a lookup service.
export const languageForCountry = (input) => {
  const country = typeof input === 'string' ? input.trim().toUpperCase() : '';
  const byCountry = {CN:'zh', KR:'ko', JP:'ja', KZ:'kk'};
  const arabic = ['AE','BH','DZ','EG','IQ','JO','KW','LB','LY','MA','MR','OM','PS','QA','SA','SD','SY','TN','YE'];
  return Object.hasOwn(byCountry,country) ? byCountry[country] : arabic.includes(country) ? 'ar' : null;
};
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary', 'X-Vercel-IP-Country');
  if (req.method !== 'GET') {
    res.setHeader('Allow','GET');
    return res.status(405).json({language:null});
  }
  return res.status(200).json({language:languageForCountry(req.headers['x-vercel-ip-country'])});
}
