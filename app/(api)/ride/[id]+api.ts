import {neon} from "@neondatabase/serverless";

export async function GET(request: Request, {id}: { id: string }) {
    if (!id)
        return Response.json({error: "Missing required fields"}, {status: 400});

    try {
        const sql = neon(`${process.env.DATABASE_URL}`);
        const response = await sql`
        SELECT
            rides.ride_id, /*id_viaje*/
            rides.origin_address, /*origen*/
            rides.destination_address, /*destino*/
            rides.origin_latitude, /*lat_origen*/
            rides.origin_longitude, /*lng_origen*/
            rides.destination_latitude, /*lat_destino*/
            rides.destination_longitude, /*lng_destino*/
            rides.ride_time, /*tiempo_estimado*/
            rides.fare_price, /*tarifa_estimada*/
            rides.payment_status, /* puede ser estado, revisar bien porque solo hay pago en efectivo*/
            rides.created_at, /*fecha_inicio puede ser*/
            'driver', json_build_object(
                'driver_id', drivers.id,
                'first_name', drivers.first_name,
                'last_name', drivers.last_name,
                'profile_image_url', drivers.profile_image_url,
                'car_image_url', drivers.car_image_url,
                'car_seats', drivers.car_seats,
                'rating', drivers.rating
            ) AS driver 
        FROM 
            rides
        INNER JOIN
            drivers ON rides.driver_id = drivers.id
        WHERE 
            rides.user_id = ${id}
        ORDER BY 
            rides.created_at DESC;
        `;

        return Response.json({data: response});
    } catch (error) {
        console.error("Error fetching recent rides:", error);
        return Response.json({error: "Internal Server Error"}, {status: 500});
    }
}