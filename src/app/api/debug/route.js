import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const client = await pool.connect();
    
    // Verificar conexión a la base de datos
    const dbCheck = await client.query('SELECT NOW() as current_time');
    
    // Verificar existencia de la tabla personas
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_name = 'personas'
      );
    `);
    
    // Verificar estructura de la tabla
    const structureCheck = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'personas';
    `);
    
    // Verificar datos de ejemplo
    const dataCheck = await client.query('SELECT COUNT(*) as count FROM personas');
    
    client.release();
    
    return NextResponse.json({
      database_connection: dbCheck.rows[0],
      table_exists: tableCheck.rows[0],
      table_structure: structureCheck.rows,
      record_count: dataCheck.rows[0],
      encryption_key_configured: !!process.env.ENCRYPTION_KEY
    });
  } catch (error) {
    console.error('Error en debug:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}