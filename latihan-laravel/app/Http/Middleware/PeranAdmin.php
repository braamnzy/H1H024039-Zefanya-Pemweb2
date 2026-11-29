<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class PeranAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        // Tolak jika pengguna belum terautentikasi atau perannya bukan admin
        if (!$request->user() || $request->user()->peran !== 'admin') {
            return response()->json([
                'sukses' => false,
                'pesan' => 'Akses ditolak. Rute ini hanya untuk administrator.',
            ], 403);
        }

        return $next($request);
    }
}