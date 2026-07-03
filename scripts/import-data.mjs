#!/usr/bin/env node
/**
 * Script para importar dados dos CSVs para o banco de dados.
 * Processa em lotes para otimizar performance com 10M registros.
 * 
 * Uso: node scripts/import-data.mjs
 */

import fs from 'fs';
import path from 'path';
import { createReadStream } from 'fs';
import { parse } from 'csv-parse';
import mysql from 'mysql2/promise';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.join(__dirname, '..');
const csvPath = '/home/ubuntu/projeto_recomendacao/Arq';

// Configuração do banco de dados
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('❌ DATABASE_URL não configurada');
  process.exit(1);
}

const BATCH_SIZE = 1000;

async function getConnection() {
  const connection = await mysql.createConnection(dbUrl);
  return connection;
}

async function importMateriais() {
  console.log('📚 Importando materiais didáticos...');
  
  const connection = await getConnection();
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
          
          for (const record of batch) {
            const sql = `
              INSERT INTO materiais (id, titulo, tipo, area, nivel, descricao, autor)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE titulo=titulo
            `;
            
            try {
              await connection.execute(sql, [
                parseInt(record.id_material),
                record.titulo,
                record.tipo,
                record.area,
                record.nivel,
                record.descricao,
                record.autor
              ]);
            } catch (err) {
              console.error(`Erro ao inserir material ${record.id_material}:`, err.message);
            }
          }
          
          console.log(`  ✓ Processados ${total} materiais`);
        }
      })
      .on('end', async () => {
        // Processar registros restantes
        for (const record of records) {
          const sql = `
            INSERT INTO materiais (id, titulo, tipo, area, nivel, descricao, autor)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE titulo=titulo
          `;
          
          try {
            await connection.execute(sql, [
              parseInt(record.id_material),
              record.titulo,
              record.tipo,
              record.area,
              record.nivel,
              record.descricao,
              record.autor
            ]);
          } catch (err) {
            console.error(`Erro ao inserir material ${record.id_material}:`, err.message);
          }
        }
        
        await connection.end();
        console.log('✅ Materiais importados com sucesso!\n');
        resolve();
      })
      .on('error', reject);
  });
}

async function importAlunos() {
  console.log('👥 Importando alunos...');
  
  const connection = await getConnection();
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
          
          for (const record of batch) {
            const disciplinas = JSON.stringify(record.disciplinas_cursadas.split(', '));
            const areas = JSON.stringify(record.areas_interesse.split(', '));
            
            const sql = `
              INSERT INTO alunos (id, nome, curso, periodo, disciplinas_cursadas, areas_interesse)
              VALUES (?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE nome=nome
            `;
            
            try {
              await connection.execute(sql, [
                parseInt(record.id_aluno),
                record.nome,
                record.curso,
                parseInt(record.periodo),
                disciplinas,
                areas
              ]);
            } catch (err) {
              console.error(`Erro ao inserir aluno ${record.id_aluno}:`, err.message);
            }
          }
          
          console.log(`  ✓ Processados ${total} alunos`);
        }
      })
      .on('end', async () => {
        for (const record of records) {
          const disciplinas = JSON.stringify(record.disciplinas_cursadas.split(', '));
          const areas = JSON.stringify(record.areas_interesse.split(', '));
          
          const sql = `
            INSERT INTO alunos (id, nome, curso, periodo, disciplinas_cursadas, areas_interesse)
            VALUES (?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE nome=nome
          `;
          
          try {
            await connection.execute(sql, [
              parseInt(record.id_aluno),
              record.nome,
              record.curso,
              parseInt(record.periodo),
              disciplinas,
              areas
            ]);
          } catch (err) {
            console.error(`Erro ao inserir aluno ${record.id_aluno}:`, err.message);
          }
        }
        
        await connection.end();
        console.log('✅ Alunos importados com sucesso!\n');
        resolve();
      })
      .on('error', reject);
  });
}

async function importInteracoes() {
  console.log('📊 Importando interações (pode levar alguns minutos)...');
  
  const connection = await getConnection();
  const records = [];
  let totalProcessed = 0;
  
  return new Promise((resolve, reject) => {
    createReadStream(`${csvPath}/interacoes.csv`)
      .pipe(parse({ columns: true }))
      .on('data', async (row) => {
        records.push(row);
        
        if (records.length >= BATCH_SIZE) {
          const batch = records.splice(0, BATCH_SIZE);
          
          for (const record of batch) {
            const sql = `
              INSERT INTO interacoes 
              (id, id_aluno, id_material, tipo_interacao, avaliacao, duracao_minutos, data)
              VALUES (?, ?, ?, ?, ?, ?, ?)
              ON DUPLICATE KEY UPDATE id=id
            `;
            
            try {
              await connection.execute(sql, [
                parseInt(record.id_interacao),
                parseInt(record.id_aluno),
                parseInt(record.id_material),
                record.tipo_interacao,
                record.avaliacao ? parseInt(record.avaliacao) : null,
                record.duracao_minutos ? parseInt(record.duracao_minutos) : null,
                record.data
              ]);
            } catch (err) {
              console.error(`Erro ao inserir interação ${record.id_interacao}:`, err.message);
            }
          }
          
          totalProcessed += batch.length;
          if (totalProcessed % 100000 === 0) {
            console.log(`  ✓ Processadas ${totalProcessed.toLocaleString('pt-BR')} interações...`);
          }
        }
      })
      .on('end', async () => {
        for (const record of records) {
          const sql = `
            INSERT INTO interacoes 
            (id, id_aluno, id_material, tipo_interacao, avaliacao, duracao_minutos, data)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE id=id
          `;
          
          try {
            await connection.execute(sql, [
              parseInt(record.id_interacao),
              parseInt(record.id_aluno),
              parseInt(record.id_material),
              record.tipo_interacao,
              record.avaliacao ? parseInt(record.avaliacao) : null,
              record.duracao_minutos ? parseInt(record.duracao_minutos) : null,
              record.data
            ]);
          } catch (err) {
            console.error(`Erro ao inserir interação ${record.id_interacao}:`, err.message);
          }
        }
        
        totalProcessed += records.length;
        await connection.end();
        console.log(`✅ Todas as ${totalProcessed.toLocaleString('pt-BR')} interações foram importadas!\n`);
        resolve();
      })
      .on('error', reject);
  });
}

async function createIndexes() {
  console.log('🔧 Criando índices para performance...');
  
  const connection = await getConnection();
  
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
  
  await connection.end();
  console.log('✅ Índices criados!\n');
}

async function main() {
  try {
    console.log('\n🚀 Iniciando importação de dados...\n');
    
    await importMateriais();
    await importAlunos();
    await importInteracoes();
    await createIndexes();
    
    console.log('🎉 Importação concluída com sucesso!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Erro durante importação:', error.message, '\n');
    process.exit(1);
  }
}

main();
