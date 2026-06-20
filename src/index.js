const express = require('express')
const app = express()
const hbs = require('hbs')
const path = require('path')
const port = process.env.PORT || 3000
const static_path = path.join(__dirname, '../views')
const partials_path = path.join(__dirname, '../views/partials')
const model = require('./model/model');
const collection1 = model.collection1;
const collection2 = model.collection2;
const { log } = require('console')
const session = require('express-session');
require('./database/config');
app.set('view engine', 'hbs')
app.set('views', static_path)
app.use('/public', express.static(path.join(__dirname, "../public")))

app.use('/css', express.static(path.join(__dirname,"../node_modules/bootstrap/dist/css")))
app.use('/js', express.static(path.join(__dirname,"../node_modules/bootstrap/dist/js")))

hbs.registerPartials(partials_path)
app.use(express.urlencoded({extended : false}))

app.use(session({
    secret: 'shantanu_secret_key',
    resave: false,
    saveUninitialized: false
}));

app.get('/', (req, res) => {
    res.render('home', {
        username: req.session.username,
        lnLogged: req.session.lnLogged
    });
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

app.post('/contactdata', async(req,res)=>{
    try {
        const username = req.body.user;
        const email = req.body.email;
        const msg = req.body.msg;
        const contactSave = new collection1({
            name : username,
            email : email,
            message : msg
        });
        const saveData = await contactSave.save();
        if(saveData){
            res.render('home');
        }
    } catch (error) {
        res.status(401).send(error)
        
    }
});

app.post('/useraccount', async(req,res)=>{
    try {
        const username = req.body.name;
        const email = req.body.email;
        const phone = req.body.phone;
        const password = req.body.password;
        const cpassword = req.body.cpassword;
        if(password == cpassword){

            const existingUser = await collection2.findOne({ email });

            if(existingUser){
                return res.send("Email already registered");
            }
            const signupSave = new collection2({
            name : username,
            email: email,
            phone : phone,
            password : password,
            cpassword : cpassword
        });

        const savesignupData = await signupSave.save();
        if(savesignupData){

            req.session.username = username;
            req.session.lnLogged = true;

            res.redirect('/');
        }

        }else{res.send('password are not matched')}
        
    } catch (error) {
        res.status(401).send(error);
        
    }
})


app.listen(port,()=>{
    console.log(`listening to the port at ${port}`)
})