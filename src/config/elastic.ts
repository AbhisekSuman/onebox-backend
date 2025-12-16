import { Client } from '@elastic/elasticsearch';

const elastic = new Client({
  node: 'http://localhost:9200'
});

export default elastic;
