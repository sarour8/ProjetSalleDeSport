var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

const http = require("http")
require('dotenv').config()
const {connectToMongoDb}= require("./config/db")
var indexRouter = require('./routes/index');
var userRouter = require('./routes/userRouter');
var exerciseRouter = require('./routes/exerciseRouter');
var productRoutes = require('./routes/productRoutes');
var orderRoutes = require('./routes/orderRoutes');
var paymentRoutes = require('./routes/paymentRoutes');
var membershipPlanRoutes = require('./routes/membershipPlanRoutes');
var subscriptionRoutes = require('./routes/subscriptionRoutes');
var classSessionRoutes = require('./routes/classSessionRoutes');
var bookingRoutes = require('./routes/bookingRoutes');
var workoutPlanRoutes = require('./routes/workoutPlanRoutes');


var app = express();


// === CORS middleware à mettre ici, avant toutes les routes ===
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "http://localhost:3000"); // ton frontend
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Credentials", "true"); // si tu utilises cookies
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});



app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/user', userRouter);
app.use('/exercises', exerciseRouter);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/payments', paymentRoutes);
app.use('/membership-plans', membershipPlanRoutes);
app.use('/subscriptions', subscriptionRoutes);
app.use('/classSessions', classSessionRoutes);
app.use('/bookings', bookingRoutes);
app.use('/workoutPlans', workoutPlanRoutes);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.json('error');
});


const server = http.createServer(app)
server.listen(process.env.Port,()=>{
  connectToMongoDb();
  console.log("app is running on port ",process.env.Port);
});
