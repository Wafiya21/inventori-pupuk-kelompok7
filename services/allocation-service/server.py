
import grpc
from concurrent import futures

import allocation_pb2
import allocation_pb2_grpc

from db import get_connection


class AllocationService(allocation_pb2_grpc.AllocationServiceServicer):

    def ValidateAllocation(self, request, context):
        conn = None
        cursor = None

        try:
            conn = get_connection()
            cursor = conn.cursor()

            query = """
                SELECT jumlah_alokasi, jumlah_terpakai
                FROM alokasi_pupuk
                WHERE id_petani = %s
                  AND id_kios = %s
                  AND id_produk = %s
            """

            cursor.execute(
                query,
                (
                    request.id_petani,
                    request.id_kios,
                    request.id_produk
                )
            )

            result = cursor.fetchone()

            if result is None:
                return allocation_pb2.AllocationResponse(
                    valid=False,
                    sisa_alokasi=0,
                    message="Data alokasi petani tidak ditemukan."
                )

            jumlah_alokasi, jumlah_terpakai = result
            sisa = jumlah_alokasi - jumlah_terpakai

            if request.jumlah_pembelian <= 0:
                return allocation_pb2.AllocationResponse(
                    valid=False,
                    sisa_alokasi=sisa,
                    message="Jumlah pembelian harus lebih dari nol."
                )

            if request.jumlah_pembelian > sisa:
                return allocation_pb2.AllocationResponse(
                    valid=False,
                    sisa_alokasi=sisa,
                    message="Jumlah pembelian melebihi sisa alokasi."
                )

            return allocation_pb2.AllocationResponse(
                valid=True,
                sisa_alokasi=sisa,
                message="Alokasi pupuk tersedia."
            )

        except Exception as e:
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details(str(e))
            return allocation_pb2.AllocationResponse()

        finally:
            if cursor:
                cursor.close()
            if conn:
                conn.close()


def serve():
    server = grpc.server(
        futures.ThreadPoolExecutor(max_workers=10)
    )

    allocation_pb2_grpc.add_AllocationServiceServicer_to_server(
        AllocationService(),
        server
    )

    server.add_insecure_port("[::]:50051")

    server.start()

    print("Allocation Service berjalan di port 50051...")
    server.wait_for_termination()


if __name__ == "__main__":
    serve()
