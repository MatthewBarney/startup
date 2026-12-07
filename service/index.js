const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();

const port = process.argv.length > 2 ? process.argv[2] : 4000;

app.use(express.json());

app.use(cookieParser());

const apiRouter = express.Router();
app.use('/api', apiRouter);

apiRouter.get('/health', (_req, res) => {
  res.send({ msg: '6D Chess service is running' });
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
