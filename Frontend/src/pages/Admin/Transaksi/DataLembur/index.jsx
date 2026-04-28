import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AiOutlineEdit, AiOutlinePlus } from 'react-icons/ai';
import { RiDeleteBin6Line } from 'react-icons/ri';
import { BiShow } from 'react-icons/bi';
import { MdOutlineKeyboardArrowDown } from 'react-icons/md';
import Layout from '../../../../layout';
import { Breadcrumb, ButtonOne } from '../../../../components';
import { getMe } from '../../../../config/redux/action';
import axios from 'axios';
import Swal from 'sweetalert2';

const DataLembur = () => {
    const [overtimeData, setOvertimeData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isError, user } = useSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getMe());
    }, [dispatch]);

    useEffect(() => {
        if (isError) {
            navigate('/login');
        }
        if (user && user.hak_akses !== 'admin') {
            navigate('/dashboard');
        }
    }, [isError, user, navigate]);

    useEffect(() => {
        fetchOvertimeData();
    }, []);

    useEffect(() => {
        filterData();
    }, [overtimeData, searchTerm, statusFilter]);

    const fetchOvertimeData = async () => {
        try {
            setIsLoading(true);
            const response = await axios.get('http://localhost:3001/overtime');
            setOvertimeData(response.data);
        } catch (error) {
            console.error('Error fetching overtime data:', error);
            Swal.fire({
                title: 'Error!',
                text: 'Gagal mengambil data lembur',
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const filterData = () => {
        let filtered = overtimeData;

        if (searchTerm) {
            filtered = filtered.filter(item => 
                item.nama_pegawai.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.nik.includes(searchTerm)
            );
        }

        if (statusFilter) {
            filtered = filtered.filter(item => item.status === statusFilter);
        }

        setFilteredData(filtered);
    };

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await axios.patch(`http://localhost:3001/overtime/${id}/status`, {
                status: newStatus
            });
            
            Swal.fire({
                title: 'Berhasil!',
                text: `Entry lembur berhasil di${newStatus === 'approved' ? 'setujui' : 'tolak'}`,
                icon: 'success',
                confirmButtonText: 'OK'
            });
            
            fetchOvertimeData();
        } catch (error) {
            const errorMsg = error.response?.data?.msg || 'Terjadi kesalahan';
            Swal.fire({
                title: 'Gagal!',
                text: errorMsg,
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
    };

    const handleDelete = async (id) => {
        try {
            const result = await Swal.fire({
                title: 'Hapus Data Lembur',
                text: 'Apakah Anda yakin ingin menghapus data lembur ini?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Hapus',
                cancelButtonText: 'Batal'
            });

            if (result.isConfirmed) {
                await axios.delete(`http://localhost:3001/overtime/${id}`);
                
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Data lembur berhasil dihapus',
                    icon: 'success',
                    confirmButtonText: 'OK'
                });
                
                fetchOvertimeData();
            }
        } catch (error) {
            const errorMsg = error.response?.data?.msg || 'Terjadi kesalahan';
            Swal.fire({
                title: 'Gagal!',
                text: errorMsg,
                icon: 'error',
                confirmButtonText: 'OK'
            });
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            pending: { color: 'bg-yellow-100 text-yellow-800', text: 'Menunggu' },
            approved: { color: 'bg-green-100 text-green-800', text: 'Disetujui' },
            rejected: { color: 'bg-red-100 text-red-800', text: 'Ditolak' }
        };

        const config = statusConfig[status] || statusConfig.pending;
        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                {config.text}
            </span>
        );
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric'
        });
    };

    return (
        <Layout>
            <div className="mb-5 lg:mb-6">
                <Breadcrumb pageName="Data Lembur" />
                <div className="mt-8 flex flex-col-reverse items-start justify-between gap-y-4 md:flex-row md:items-center">
                    <div className="w-full md:w-auto">
                        <h2 className="mb-1.5 text-2xl font-semibold text-black dark:text-white">
                            Data Lembur Pegawai
                        </h2>
                        <p className="font-medium">Kelola data lembur dan persetujuan untuk semua pegawai</p>
                    </div>
                    <div className="w-full md:w-auto">
                        <Link to="/admin/transaksi/overtime/form-add">
                            <ButtonOne>
                                <span className="me-1 text-xs">
                                    <AiOutlinePlus />
                                </span>
                                Tambah Data Lembur
                            </ButtonOne>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="mb-6 flex flex-col gap-4 rounded-sm border border-stroke bg-white p-4 shadow-default dark:border-strokedark dark:bg-boxdark md:flex-row">
                <div className="flex-1">
                    <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                        Cari Pegawai
                    </label>
                    <input
                        type="text"
                        placeholder="Cari berdasarkan nama atau NIK..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full rounded border border-stroke bg-transparent px-3 py-2 outline-none transition focus:border-primary dark:border-form-strokedark dark:bg-form-input"
                    />
                </div>
                <div className="w-full md:w-48">
                    <label className="mb-2 block text-sm font-medium text-black dark:text-white">
                        Filter Status
                    </label>
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full appearance-none rounded border border-stroke bg-transparent px-3 py-2 outline-none transition focus:border-primary dark:border-form-strokedark dark:bg-form-input"
                        >
                            <option value="">Semua Status</option>
                            <option value="pending">Menunggu</option>
                            <option value="approved">Disetujui</option>
                            <option value="rejected">Ditolak</option>
                        </select>
                        <span className="absolute right-3 top-1/2 -translate-y-1/2">
                            <MdOutlineKeyboardArrowDown />
                        </span>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                <div className="border-b border-stroke px-6.5 py-4 dark:border-strokedark">
                    <h3 className="font-semibold text-black dark:text-white">
                        Daftar Data Lembur ({filteredData.length} entries)
                    </h3>
                </div>

                <div className="p-6.5">
                    {isLoading ? (
                        <div className="text-center py-8">Loading...</div>
                    ) : filteredData.length === 0 ? (
                        <div className="text-center py-8">
                            <p className="text-gray-500">Tidak ada data lembur yang ditemukan</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full table-auto">
                                <thead>
                                    <tr className="bg-gray-2 text-left dark:bg-meta-4">
                                        <th className="min-w-[50px] px-4 py-4 font-medium text-black dark:text-white">
                                            No
                                        </th>
                                        <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">
                                            NIK
                                        </th>
                                        <th className="min-w-[160px] px-4 py-4 font-medium text-black dark:text-white">
                                            Nama Pegawai
                                        </th>
                                        <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">
                                            Tanggal
                                        </th>
                                        <th className="min-w-[100px] px-4 py-4 font-medium text-black dark:text-white">
                                            Jam Lembur
                                        </th>
                                        <th className="min-w-[120px] px-4 py-4 font-medium text-black dark:text-white">
                                            Status
                                        </th>
                                        <th className="min-w-[200px] px-4 py-4 font-medium text-black dark:text-white">
                                            Alasan
                                        </th>
                                        <th className="px-4 py-4 font-medium text-black dark:text-white">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredData.map((item, index) => (
                                        <tr key={item.id} className="border-b border-stroke dark:border-strokedark">
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                {item.nik}
                                            </td>
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                {item.nama_pegawai}
                                            </td>
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                {formatDate(item.tanggal)}
                                            </td>
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                {item.jam_lembur} jam
                                            </td>
                                            <td className="px-4 py-4">
                                                {getStatusBadge(item.status)}
                                            </td>
                                            <td className="px-4 py-4 text-black dark:text-white">
                                                <div className="max-w-xs truncate" title={item.alasan}>
                                                    {item.alasan}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center space-x-3.5">
                                                    {item.status === 'pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(item.id, 'approved')}
                                                                className="text-green-600 hover:text-green-900"
                                                                title="Setujui"
                                                            >
                                                                ✓
                                                            </button>
                                                            <button
                                                                onClick={() => handleStatusUpdate(item.id, 'rejected')}
                                                                className="text-red-600 hover:text-red-900"
                                                                title="Tolak"
                                                            >
                                                                ✗
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        className="text-meta-1 hover:text-red-600"
                                                        title="Hapus"
                                                    >
                                                        <RiDeleteBin6Line />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default DataLembur;