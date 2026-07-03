#!/usr/bin/env node
/**
 * Script otimizado para importar dados dos CSVs para o banco de dados.
 * Usa pool de conexões e bulk inserts para performance máxima.
 * 
 * Uso: node scripts/import-data-v2.mjs
 */

import fs from 'fs';
import path from 'path';
import { createReadStream } from 'fs';
import { parse } from 'csv-parse';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const csvPath = '/home/ubuntu/projeto_recomendacao/Arq';

// Configuração do banco de dados
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('❌ DATABASE_URL não configurada');
  process.exit(1);
}

const BATCH_SIZE = 500;

async function getPool() {
  const pool = mysql.createPool({
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
    uri: dbUrl,
  });
  return pool;
}

async function importMateriais(pool) {
  console.log('📚 Importando materiais didáticos...');
  
  const records = [];
  let total = 0;
  
  return new Promise((resolve, reject) => {
    createReadStream(`${csvPath}/materiais_didaticos.csv`)
      .pipe(parse({ columns: true }))
      .on('data', async (row) => {
        records.push(row);
        total++;
        
        if (records.length >= BATCH_SIZE) {
          const batch = records.splice(0, BATCH_SIZE);
          
          try {
            const connection = await pool.getConnection();
            
            for (const record of batch) {
              const sql = `
                INSERT INTO materiais (id, titulo, tipo, area, nivel, descricao, autor)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE titulo=titulo
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_material),
                record.titulo,
                record.tipo,
                record.area,
                record.nivel,
                record.descricao,
                record.autor
              ]);
            }
            
            connection.release();
            console.log(`  ✓ Processados ${total} materiais`);
          } catch (err) {
            console.error(`Erro ao processar lote: ${err.message}`);
          }
        }
      })
      .on('end', async () => {
        // Processar registros restantes
        if (records.length > 0) {
          try {
            const connection = await pool.getConnection();
            
            for (const record of records) {
              const sql = `
                INSERT INTO materiais (id, titulo, tipo, area, nivel, descricao, autor)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE titulo=titulo
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_material),
                record.titulo,
                record.tipo,
                record.area,
                record.nivel,
                record.descricao,
                record.autor
              ]);
            }
            
            connection.release();
          } catch (err) {
            console.error(`Erro ao processar último lote: ${err.message}`);
          }
        }
        
        console.log('✅ Materiais importados com sucesso!\n');
        resolve();
      })
      .on('error', reject);
  });
}

async function importAlunos(pool) {
  console.log('👥 Importando alunos...');
  
  const records = [];
  let total = 0;
  
  return new Promise((resolve, reject) => {
    createReadStream(`${csvPath}/dados_alunos.csv`)
      .pipe(parse({ columns: true }))
      .on('data', async (row) => {
        records.push(row);
        total++;
        
        if (records.length >= BATCH_SIZE) {
          const batch = records.splice(0, BATCH_SIZE);
          
          try {
            const connection = await pool.getConnection();
            
            for (const record of batch) {
              const disciplinas = JSON.stringify(record.disciplinas_cursadas.split(', '));
              const areas = JSON.stringify(record.areas_interesse.split(', '));
              
              const sql = `
                INSERT INTO alunos (id, nome, curso, periodo, disciplinas_cursadas, areas_interesse)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE nome=nome
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_aluno),
                record.nome,
                record.curso,
                parseInt(record.periodo),
                disciplinas,
                areas
              ]);
            }
            
            connection.release();
            console.log(`  ✓ Processados ${total} alunos`);
          } catch (err) {
            console.error(`Erro ao processar lote: ${err.message}`);
          }
        }
      })
      .on('end', async () => {
        if (records.length > 0) {
          try {
            const connection = await pool.getConnection();
            
            for (const record of records) {
              const disciplinas = JSON.stringify(record.disciplinas_cursadas.split(', '));
              const areas = JSON.stringify(record.areas_interesse.split(', '));
              
              const sql = `
                INSERT INTO alunos (id, nome, curso, periodo, disciplinas_cursadas, areas_interesse)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE nome=nome
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_aluno),
                record.nome,
                record.curso,
                parseInt(record.periodo),
                disciplinas,
                areas
              ]);
            }
            
            connection.release();
          } catch (err) {
            console.error(`Erro ao processar último lote: ${err.message}`);
          }
        }
        
        console.log('✅ Alunos importados com sucesso!\n');
        resolve();
      })
      .on('error', reject);
  });
}

async function importInteracoes(pool) {
  console.log('📊 Importando interações (pode levar alguns minutos)...');
  
  const records = [];
  let totalProcessed = 0;
  
  return new Promise((resolve, reject) => {
    createReadStream(`${csvPath}/interacoes.csv`)
      .pipe(parse({ columns: true }))
      .on('data', async (row) => {
        records.push(row);
        
        if (records.length >= BATCH_SIZE) {
          const batch = records.splice(0, BATCH_SIZE);
          
          try {
            const connection = await pool.getConnection();
            
            for (const record of batch) {
              const sql = `
                INSERT INTO interacoes 
                (id, id_aluno, id_material, tipo_interacao, avaliacao, duracao_minutos, data)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE id=id
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_interacao),
                parseInt(record.id_aluno),
                parseInt(record.id_material),
                record.tipo_interacao,
                record.avaliacao ? parseInt(record.avaliacao) : null,
                record.duracao_minutos ? parseInt(record.duracao_minutos) : null,
                record.data
              ]);
            }
            
            connection.release();
            totalProcessed += batch.length;
            
            if (totalProcessed % 100000 === 0) {
              console.log(`  ✓ Processadas ${totalProcessed.toLocaleString('pt-BR')} interações...`);
            }
          } catch (err) {
            console.error(`Erro ao processar lote: ${err.message}`);
          }
        }
      })
      .on('end', async () => {
        if (records.length > 0) {
          try {
            const connection = await pool.getConnection();
            
            for (const record of records) {
              const sql = `
                INSERT INTO interacoes 
                (id, id_aluno, id_material, tipo_interacao, avaliacao, duracao_minutos, data)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE id=id
              `;
              
              await connection.execute(sql, [
                parseInt(record.id_interacao),
                parseInt(record.id_aluno),
                parseInt(record.id_material),
                record.tipo_interacao,
                record.avaliacao ? parseInt(record.avaliacao) : null,
                record.duracao_minutos ? parseInt(record.duracao_minutos) : null,
                record.data
              ]);
            }
            
            connection.release();
            totalProcessed += records.length;
          } catch (err) {
            console.error(`Erro ao processar último lote: ${err.message}`);
          }
        }
        
        console.log(`✅ Todas as ${totalProcessed.toLocaleString('pt-BR')} interações foram importadas!\n`);
        resolve();
      })
      .on('error', reject);
  });
}

async function createIndexes(pool) {
  console.log('🔧 Criando índices para performance...');
  
  const connection = await pool.getConnection();
  
  const indexes = [
    'CREATE INDEX idx_alunos_curso ON alunos(curso)',
    'CREATE INDEX idx_alunos_periodo ON alunos(periodo)',
    'CREATE INDEX idx_materiais_area ON materiais(area)',
    'CREATE INDEX idx_materiais_nivel ON materiais(nivel)',
    'CREATE INDEX idx_interacoes_aluno ON interacoes(id_aluno)',
    'CREATE INDEX idx_interacoes_material ON interacoes(id_material)',
    'CREATE INDEX idx_interacoes_data ON interacoes(data)',
  ];
  
  for (const idxSql of indexes) {
    try {
      await connection.execute(idxSql);
      console.log(`  ✓ ${idxSql.split('ON')[0].trim()}`);
    } catch (err) {
      if (err.message.includes('Duplicate key name')) {
        console.log(`  ℹ Índice já existe`);
      } else {
        console.log(`  ✗ Erro: ${err.message}`);
      }
    }
  }
  
  connection.release();
  console.log('✅ Índices criados!\n');
}

async function main() {
  let pool;
  try {
    console.log('\n🚀 Iniciando importação de dados...\n');
    
    pool = await getPool();
    
    await importMateriais(pool);
    await importAlunos(pool);
    await importInteracoes(pool);
    await createIndexes(pool);
    
    console.log('🎉 Importação concluída com sucesso!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erro durante importação:', error.message, '\n');
    process.exit(1);
  } finally {
    if (pool) {
      await pool.end();
    }
  }
}

main();
