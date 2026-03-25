import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const supabaseUrl = 'https://ehzonpznwehccutrxbmu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoem9ucHpud2VoY2N1dHJ4Ym11Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3Mzc0NzgzNiwiZXhwIjoyMDg5MzIzODM2fQ.EkUq3Ir-qWYdZ1Zp0r2RkGwqcWJ09AfnJh8hyn1hMtU';

const supabase = createClient(supabaseUrl, supabaseKey);

const schema = readFileSync('./supabase/schema.sql', 'utf-8');

// 分割 SQL 语句
const statements = schema
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'));

console.log(`准备执行 ${statements.length} 条 SQL 语句...`);

for (let i = 0; i < statements.length; i++) {
  const stmt = statements[i] + ';';
  console.log(`\n[${i + 1}/${statements.length}] 执行中...`);
  
  try {
    const { data, error } = await supabase.rpc('exec', { sql: stmt });
    
    if (error) {
      console.error('❌ 错误:', error.message);
      // 继续执行下一条
    } else {
      console.log('✅ 成功');
    }
  } catch (err) {
    console.error('❌ 异常:', err.message);
  }
}

console.log('\n✅ Schema 执行完成！');
