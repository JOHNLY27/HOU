import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.get('/products/', { params: { category: 'lounge' } })
  .then(res => {
     const data = res.data;
     const items = data.results || data;
     console.log('ITEMS LENGTH:', items.length);
     console.log('ITEMS:', items);
  })
  .catch(err => {
     console.error('ERROR:', err.message);
     if (err.response) console.error('DATA:', err.response.data);
  });
