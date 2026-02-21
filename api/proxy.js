export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  const url = new URL(req.url);
  url.hostname = "generativelanguage.googleapis.com";

  const init = {
    method: req.method,
    headers: req.headers,
  };
  
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body;
  }

  const newReq = new Request(url.toString(), init);
  newReq.headers.delete("x-forwarded-for");
  newReq.headers.delete("x-real-ip");

  return fetch(newReq);
}
 
