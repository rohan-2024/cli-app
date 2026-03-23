import dotenv from 'dotenv';
dotenv.config({ path: "../.env" });
import sqlite3 from "sqlite3";

const sqlite = sqlite3.verbose();
// DB connection
const db = new sqlite3.Database(process.env.DB_PATH_TEST, (err) => {
  if (err) {
    console.error("DB connection error:", err.message);
  } else {
    console.log("Connected to SQLite DB");
  }
});

// DB table creation
  db.run(`CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, first_name TEXT,last_name TEXT, hubspot_id TEXT)`,(err)=>{
    if(err){
        console.log("Table creation error: ",err.message)
    }else{
        console.log("Table created")
    }
  });
  
  // Fetching all contacts from db
function fetchContactsFromDB(){

    return new Promise((res,rej)=>{
        db.all(`SELECT * FROM contacts`,[],(err,rows)=>{
        if(err){
            rej(err);
        }else{
            res(rows);
        }
    })
    });
}


    async function fetchContactsFromHubspot(){
        let url='https://api.hubapi.com/crm/v3/objects/contacts?limit=10';
    const options = {method: 'GET', headers: {Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`}};
    
    let allContact=[];
while(url){
    const res=await fetch(url, options)
    const data=await res.json();

    const contacts=data.results.map((record)=>({
        first_name:record.properties.firstname,
        last_name:record.properties.lastname,
        email:record.properties.email,
        hubspot_id:record.id,
    }))

    allContact.push(...contacts);
     if (data.paging && data.paging.next && data.paging.next.link) {
      url = data.paging.next.link;
    } else {
      url = null; 
    }
}
    return allContact;
  }

  async function sendContactsFromHubspotToDB() {
    
  const hubspot_contacts=await fetchContactsFromHubspot();
  const dbcontacts=await fetchContactsFromDB();

  const existingEmails=dbcontacts.map(c=>c.email);

  for(let contact of hubspot_contacts){

    if(contact.email && !existingEmails.includes(contact.email)){

    db.run(`INSERT INTO contacts (email, first_name, last_name, hubspot_id) VALUES(?,?,?,?)`,[contact.email,contact.first_name,contact.last_name,contact.hubspot_id],(err)=>{
        if(err){
            console.log("Error: ",err.message)
        }
    })
    
}

  }
}

async function sendContactsFromDBToHubspot() {

    let url='https://api.hubapi.com/crm/v3/objects/contacts/batch/create';
    const options = {method: 'POST', headers: {Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`, 'Content-Type': 'application/json'}};
    
    const hubspot_contacts=await fetchContactsFromHubspot();
    const db_contacts=await fetchContactsFromDB();

    const existingEmails=hubspot_contacts.map(c=>c.email);

    let newContacts=db_contacts.filter((contact)=>!existingEmails.includes(contact.email))

    if(newContacts.length==0){
        console.log("No new contacts")
        return;
    }


      let formattedContacts = newContacts.map((contact) => ({
        properties: {
            email: contact.email,
            firstname: contact.first_name,
            lastname: contact.last_name
        }
    }));

    options.body=JSON.stringify({inputs:formattedContacts});

    const res=await fetch(url,options);
    const data=await res.json();
    console.log("Response from hubspot",data);

}