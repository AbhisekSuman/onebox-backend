import express from 'express';
import routes from './routes';
import cors from 'cors';
import emailsRoute from './routes/emails';
import replyRoute from './routes/reply';

const app = express();
app.use(cors({
  origin: 'http://localhost:5173'
}));
app.use(express.json());
// app.use('/api', routes);

app.use('/api/emails', emailsRoute);

app.use('/emails', replyRoute )


export default app;
