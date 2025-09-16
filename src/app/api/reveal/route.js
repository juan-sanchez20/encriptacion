import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request) {
  console.log('Reveal API called');
  
  try {
    const { id, tipo } = await request.json();
    console.log('Params received:', { id, tipo });

    // Validaciones básicas
    if (!id || !tipo) {
      return NextResponse.json(
        { success: false, message: 'Faltan parámetros: id y tipo son requeridos' },
        { status: 400 }
      );
    }

    if (tipo !== 'correo' && tipo !== 'celular') {
      return NextResponse.json(
        { success: false, message: 'Tipo debe ser "correo" o "celular"' },
        { status: 400 }
      );
    }

    const encryptionKey = process.env.ENCRYPTION_KEY;
    console.log('Encryption key exists:', !!encryptionKey);

    if (!encryptionKey) {
      return NextResponse.json(
        { success: false, message: 'Clave de encriptación no configurada en el servidor' },
        { status: 500 }
      );
    }

    const client = await pool.connect();
    console.log('Database connected');

    try {
      // Primero verifiquemos si el registro existe
      const recordCheck = await client.query(
        'SELECT id, numero_documento, nombre FROM personas WHERE id = $1',
        [id]
      );

      if (recordCheck.rows.length === 0) {
        return NextResponse.json(
          { success: false, message: 'No se encontró la persona con el ID especificado' },
          { status: 404 }
        );
      }

      console.log('Record found:', recordCheck.rows[0]);

      // Intentar desencriptación directa
      let query = `
        SELECT pgp_sym_decrypt(${tipo}, $1) as valor 
        FROM personas 
        WHERE id = $2
      `;

      console.log('Executing query:', query);
      
      const result = await client.query(query, [encryptionKey, id]);
      console.log('Query result:', result.rows[0]);

      if (result.rows.length > 0) {
        const valorDesencriptado = result.rows[0].valor;
        
        if (valorDesencriptado) {
          return NextResponse.json({ 
            success: true, 
            valor: valorDesencriptado 
          });
        }
      }

      // Si llegamos aquí, intentemos método alternativo
      console.log('Trying alternative method...');
      
      const altResult = await client.query(
        `SELECT encode(${tipo}, 'hex') as dato_hex FROM personas WHERE id = $1`,
        [id]
      );
      
      if (altResult.rows.length > 0 && altResult.rows[0].dato_hex) {
        const hexData = altResult.rows[0].dato_hex;
        console.log('Hex data:', hexData);
        
        const decryptResult = await client.query(
          'SELECT pgp_sym_decrypt(decode($1, \'hex\'), $2) as valor',
          [hexData, encryptionKey]
        );
        
        console.log('Alternative decrypt result:', decryptResult.rows[0]);
        
        if (decryptResult.rows.length > 0 && decryptResult.rows[0].valor) {
          return NextResponse.json({ 
            success: true, 
            valor: decryptResult.rows[0].valor 
          });
        }
      }

      return NextResponse.json(
        { success: false, message: 'No se pudo desencriptar el dato. Verifique la clave de encriptación.' },
        { status: 500 }
      );

    } catch (dbError) {
      console.error('Database error in reveal:', dbError);
      
      // Error más específico
      let errorMessage = 'Error al desencriptar';
      if (dbError.message.includes('decrypt')) {
        errorMessage = 'Error de desencriptación. La clave podría ser incorrecta o los datos no están en el formato esperado.';
      }
      
      return NextResponse.json(
        { success: false, message: errorMessage },
        { status: 500 }
      );
    } finally {
      client.release();
    }

  } catch (error) {
    console.error('General error in reveal API:', error);
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor: ' + error.message },
      { status: 500 }
    );
  }
}