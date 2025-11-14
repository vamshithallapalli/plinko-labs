require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const roundsRouter = require('./routes/rounds');
const verifyRouter = require('./routes/verify');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

app.use('/api/rounds', roundsRouter);
app.use('/api/verify', verifyRouter);

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> {
    console.log('MongoDB connected');
    app.listen(PORT, ()=> console.log('Server listening on', PORT));
  })
  .catch(err => {
    console.error('DB connect error', err);
    process.exit(1);
  });
