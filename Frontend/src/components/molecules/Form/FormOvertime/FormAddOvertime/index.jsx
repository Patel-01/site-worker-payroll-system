import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AiOutlineClose } from 'react-icons/ai';
import { useDispatch, useSelector } from 'react-redux';
import { Breadcrumb, ButtonOne, ButtonTwo } from '../../../../../components';
import { MdOutlineKeyboardArrowDown } from 'react-icons/md';
import Layout from '../../../../../layout';
import { getMe } from '../../../../../config/redux/action';
import axios from 'axios';
import Swal from 'sweetalert2';

const FormAddOvertime = () => {
    const [formData, setFormData] = useState({
        nik: '',
        tanggal: '',
        jam_lembur: '',
        alasan: ''
    });

    const [employees, setEmployees] = useState([]);
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    const { nik, tanggal, jam_lembur, alasan } = formData;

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

    // Fetch employees for dropdown
    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const response = await axios.get('http://localhost:3001/data_pegawai');
                setEmployees(response.data);
            } catch (error) {
                console.error('Error fetching employees:', error);
            }
        };
        fetchEmployees();
    }, []);

    const validateForm = () => {
        const newErrors = {};

        // Validate NIK
        if (!nik) {
            newErrors.nik = 'NIK wajib dipilih';
        }

        // Validate date
        if (!tanggal) {
            newErrors.tanggal = 'Tanggal wajib diisi';
        } else {
            const entryDate = new Date(tanggal);
            const today = new Date();
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(today.getDate() - 7);

            // Reset time to compare dates only
            today.setHours(23, 59, 59, 999);
            entryDate.setHours(0, 0, 0, 0);
            sevenDaysAgo.setHours(0, 0, 0, 0);

            if (entryDate > today) {
                newErrors.tanggal = 'Tanggal tidak boleh di masa depan';
            } else if (entryDate < sevenDaysAgo) {
                newErrors.tanggal = 'Tanggal tidak boleh lebih dari 7 hari yang lalu';
            }
        }

        // Validate overtime hours
        if (!jam_lembur) {
            newErrors.jam_lembur = 'Jam lembur wajib diisi';
        } else {
            const hours = parseFloat(jam_lembur);
            if (isNaN(hours) || hours < 1 || hours > 6) {
                newErrors.jam_lembur = 'Jam lembur harus antara 1-6 jam';
            }
        }

        // Validate reason
        if (!alasan) {
            newErrors.alasan = 'Alasan wajib diisi';
        } else if (alasan.length < 10) {
            newErrors.alasan = 'Alasan harus minimal 10 karakter';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const onInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const saveOvertime = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            await axios.post('http://localhost:3001/overtime', {
                nik,
                tanggal,
                jam_lembur: parseFloat(jam_lembur),
                alasan
            });

            Swal.fire({
                title: 'Berhasil!',
                text: 'Data lembur berhasil ditambahkan',
                icon: 'success',
                confirmButtonText: 'OK'
            }).then(() => {
                navigate('/admin/transaksi/overtime');
            });

        } catch (error) {
            const errorMsg = error.response?.data?.msg || 'Terjadi kesalahan';
            Swal.fire({
                title: 'Gagal!',
                text: errorMsg,
                icon: 'error',
                confirmButtonText: 'OK'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const selectedEmployee = employees.find(emp => emp.nik === nik);

    return (
        <Layout>
            <div className="mb-5 lg:mb-6">
                <Breadcrumb pageName="Form Tambah Data Lembur" />
                <div className="mt-8 flex flex-col-reverse items-start justify-between gap-y-4 md:flex-row md:items-center">
                    <div className="w-full md:w-auto">
                        <h2 className="mb-1.5 text-2xl font-semibold text-black dark:text-white">
                            Tambah Data Lembur
                        </h2>
                        <p className="font-medium">Silahkan isi form untuk menambah data lembur pegawai</p>
                    </div>
                    <div className="w-full md:w-auto">
                        <Link
                            to="/admin/transaksi/overtime"
                            className="inline-flex items-center gap-2.5 rounded bg-meta-3 px-4 py-2 font-medium text-white hover:bg-opacity-90"
                        >
                            <AiOutlineClose />
                            Tutup
                        </Link>
                    </div>
                </div>
            </div>

            <div className="rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
                <div className="border-b border-stroke px-6.5 py-4 dark:border-strokedark">
                    <h3 className="font-semibold text-black dark:text-white">
                        Form Tambah Data Lembur
                    </h3>
                </div>

                <form onSubmit={saveOvertime}>
                    <div className="p-6.5">
                        <div className="mb-4.5 flex flex-col gap-6 xl:flex-row">
                            {/* Employee Selection */}
                            <div className="w-full xl:w-1/2">
                                <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                                    Pilih Pegawai <span className="text-meta-1">*</span>
                                </label>
                                <div className="relative z-20 bg-transparent dark:bg-form-input">
                                    <select
                                        name="nik"
                                        value={nik}
                                        onChange={onInputChange}
                                        className={`relative z-20 w-full appearance-none rounded border bg-transparent px-5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary ${
                                            errors.nik ? 'border-meta-1' : 'border-stroke'
                                        }`}
                                    >
                                        <option value="" disabled>
                                            Pilih Pegawai
                                        </option>
                                        {employees.map((employee) => (
                                            <option key={employee.nik} value={employee.nik}>
                                                {employee.nik} - {employee.nama_pegawai}
                                            </option>
                                        ))}
                                    </select>
                                    <span className="absolute right-4 top-1/2 z-30 -translate-y-1/2">
                                        <MdOutlineKeyboardArrowDown />
                                    </span>
                                </div>
                                {errors.nik && <p className="text-meta-1 text-sm mt-1">{errors.nik}</p>}
                                {selectedEmployee && (
                                    <p className="text-sm text-meta-3 mt-1">
                                        Jabatan: {selectedEmployee.jabatan}
                                    </p>
                                )}
                            </div>

                            {/* Date */}
                            <div className="w-full xl:w-1/2">
                                <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                                    Tanggal <span className="text-meta-1">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="tanggal"
                                    value={tanggal}
                                    onChange={onInputChange}
                                    className={`w-full rounded border-[1.5px] bg-transparent px-5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary ${
                                        errors.tanggal ? 'border-meta-1' : 'border-stroke'
                                    }`}
                                />
                                {errors.tanggal && <p className="text-meta-1 text-sm mt-1">{errors.tanggal}</p>}
                            </div>
                        </div>

                        <div className="mb-4.5">
                            <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                                Jam Lembur <span className="text-meta-1">*</span>
                            </label>
                            <input
                                type="number"
                                name="jam_lembur"
                                value={jam_lembur}
                                onChange={onInputChange}
                                min="1"
                                max="6"
                                step="0.5"
                                placeholder="Masukkan jam lembur (1-6 jam)"
                                className={`w-full rounded border-[1.5px] bg-transparent px-5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary ${
                                    errors.jam_lembur ? 'border-meta-1' : 'border-stroke'
                                }`}
                            />
                            {errors.jam_lembur && <p className="text-meta-1 text-sm mt-1">{errors.jam_lembur}</p>}
                            <p className="text-sm text-gray-600 mt-1">
                                Maksimal 6 jam per hari sesuai kebijakan perusahaan
                            </p>
                        </div>

                        <div className="mb-6">
                            <label className="mb-3 block text-sm font-medium text-black dark:text-white">
                                Alasan Lembur <span className="text-meta-1">*</span>
                            </label>
                            <textarea
                                name="alasan"
                                value={alasan}
                                onChange={onInputChange}
                                rows="4"
                                placeholder="Jelaskan alasan lembur minimal 10 karakter"
                                className={`w-full rounded border-[1.5px] bg-transparent px-5 py-3 outline-none transition focus:border-primary active:border-primary dark:border-form-strokedark dark:bg-form-input dark:focus:border-primary ${
                                    errors.alasan ? 'border-meta-1' : 'border-stroke'
                                }`}
                            />
                            {errors.alasan && <p className="text-meta-1 text-sm mt-1">{errors.alasan}</p>}
                            <p className="text-sm text-gray-600 mt-1">
                                {alasan.length}/10 karakter minimum
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <ButtonOne type="submit" disabled={isLoading}>
                                {isLoading ? 'Menyimpan...' : 'Simpan Data'}
                            </ButtonOne>
                            <ButtonTwo type="button" onClick={() => navigate('/admin/transaksi/overtime')}>
                                Batal
                            </ButtonTwo>
                        </div>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default FormAddOvertime;