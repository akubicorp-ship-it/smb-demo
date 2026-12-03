import {seed} from './seed';
// Urutan penyimpanan: PostgreSQL (DATABASE_URL) → Upstash KV → memori (hanya untuk dev/demo; hilang saat restart).
const PGURL=process.env.DATABASE_URL;
let pool=globalThis.__smbpg;
async function pg(){
 if(pool)return pool;
 const {Pool}=await import('pg');
 pool=globalThis.__smbpg=new Pool({
  connectionString:PGURL,max:Number(process.env.PG_POOL_MAX||5),
  idleTimeoutMillis:Number(process.env.PG_IDLE_MS||30000), // koneksi app→DB ditutup otomatis bila idle (checklist #48)
  connectionTimeoutMillis:8000,statement_timeout:15000,
  ssl:process.env.PG_SSL==='1'?{rejectUnauthorized:process.env.PG_SSL_STRICT!=='0'}:undefined,
 });
 pool.on('error',()=>{});
 await pool.query('CREATE TABLE IF NOT EXISTS kv (k text PRIMARY KEY, v jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())');
 return pool;
}
const U=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL,T=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN;
const mem=globalThis.__smb||(globalThis.__smb={});
const H={Authorization:`Bearer ${T}`};
export async function get(k){
 if(PGURL){const r=await (await pg()).query('SELECT v FROM kv WHERE k=$1',[k]);if(r.rows[0])return r.rows[0].v}
 else if(U){try{const r=await fetch(`${U}/get/${k}`,{headers:H,cache:'no-store'});const j=await r.json();if(j.result)return JSON.parse(j.result)}catch{}}
 else if(mem[k])return mem[k];
 return structuredClone(seed[k]||[]);
}
export async function set(k,v){if(PGURL){await (await pg()).query('INSERT INTO kv(k,v,updated_at) VALUES($1,$2::jsonb,now()) ON CONFLICT (k) DO UPDATE SET v=EXCLUDED.v,updated_at=now()',[k,JSON.stringify(v)])}else if(U)await fetch(`${U}/set/${k}`,{method:'POST',headers:H,body:JSON.stringify(v)});else mem[k]=v}
