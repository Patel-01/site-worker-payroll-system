import Overtime from "../models/OvertimeModel.js";
import DataPegawai from "../models/DataPegawaiModel.js";
import moment from "moment";
import "moment/locale/id.js";
import { Op } from "sequelize";

// Create overtime entry with validations
export const createOvertimeEntry = async (req, res) => {
    const { nik, tanggal, jam_lembur, alasan } = req.body;

    try {
        // Frontend validation should already handle these, but backend must validate too
        if (!nik || !tanggal || !jam_lembur || !alasan) {
            return res.status(400).json({ 
                msg: "Semua field wajib diisi" 
            });
        }

        // Validate overtime hours range
        if (jam_lembur < 1 || jam_lembur > 6) {
            return res.status(400).json({ 
                msg: "Jam lembur harus antara 1-6 jam" 
            });
        }

        // Validate reason length
        if (alasan.length < 10) {
            return res.status(400).json({ 
                msg: "Alasan harus minimal 10 karakter" 
            });
        }

        // Validate date - not in future
        const entryDate = moment(tanggal);
        const today = moment();
        
        if (entryDate.isAfter(today)) {
            return res.status(400).json({ 
                msg: "Tanggal tidak boleh di masa depan" 
            });
        }

        // Validate date - not more than 7 days in past
        const sevenDaysAgo = moment().subtract(7, 'days');
        if (entryDate.isBefore(sevenDaysAgo)) {
            return res.status(400).json({ 
                msg: "Tanggal tidak boleh lebih dari 7 hari yang lalu" 
            });
        }

        // Check if employee exists
        const employee = await DataPegawai.findOne({
            where: { nik: nik }
        });

        if (!employee) {
            return res.status(404).json({ 
                msg: "Pegawai dengan NIK tersebut tidak ditemukan" 
            });
        }

        // Check for duplicate entry (same worker + same date)
        const existingEntry = await Overtime.findOne({
            where: {
                nik: nik,
                tanggal: tanggal
            }
        });

        if (existingEntry) {
            return res.status(400).json({ 
                msg: "Entry lembur untuk tanggal ini sudah ada" 
            });
        }

        // Check monthly overtime limit (60 hours)
        const currentMonth = entryDate.month() + 1;
        const currentYear = entryDate.year();
        
        const monthlyOvertime = await Overtime.sum('jam_lembur', {
            where: {
                nik: nik,
                [Op.and]: [
                    { tanggal: { [Op.gte]: moment(`${currentYear}-${currentMonth}-01`).toDate() } },
                    { tanggal: { [Op.lt]: moment(`${currentYear}-${currentMonth}-01`).add(1, 'month').toDate() } }
                ]
            }
        });

        const totalMonthlyHours = (monthlyOvertime || 0) + parseFloat(jam_lembur);
        
        if (totalMonthlyHours > 60) {
            return res.status(400).json({ 
                msg: `Total jam lembur bulan ini akan melebihi batas 60 jam (saat ini: ${monthlyOvertime || 0} jam)` 
            });
        }

        // Create overtime entry
        const overtimeEntry = await Overtime.create({
            nik: nik,
            nama_pegawai: employee.nama_pegawai,
            tanggal: tanggal,
            jam_lembur: jam_lembur,
            alasan: alasan,
            bulan: entryDate.format('MMMM').toLowerCase(),
            tahun: entryDate.year(),
            status: 'pending'
        });

        res.status(201).json({ 
            msg: "Entry lembur berhasil ditambahkan",
            data: overtimeEntry
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};

// Get all overtime entries
export const getOvertimeEntries = async (req, res) => {
    try {
        const overtimeEntries = await Overtime.findAll({
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(overtimeEntries);
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};

// Get overtime entry by ID
export const getOvertimeEntryById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const overtimeEntry = await Overtime.findByPk(id);
        
        if (!overtimeEntry) {
            return res.status(404).json({ 
                msg: "Entry lembur tidak ditemukan" 
            });
        }

        res.status(200).json(overtimeEntry);
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};

// Update overtime entry status (approve/reject)
export const updateOvertimeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ 
                msg: "Status harus 'approved' atau 'rejected'" 
            });
        }

        const overtimeEntry = await Overtime.findByPk(id);
        
        if (!overtimeEntry) {
            return res.status(404).json({ 
                msg: "Entry lembur tidak ditemukan" 
            });
        }

        await Overtime.update(
            { status: status },
            { where: { id: id } }
        );

        res.status(200).json({ 
            msg: `Entry lembur berhasil di${status === 'approved' ? 'setujui' : 'tolak'}` 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};

// Get overtime entries by employee
export const getOvertimeByEmployee = async (req, res) => {
    try {
        const { nik } = req.params;
        
        const overtimeEntries = await Overtime.findAll({
            where: { nik: nik },
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(overtimeEntries);
    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};

// Delete overtime entry
export const deleteOvertimeEntry = async (req, res) => {
    try {
        const { id } = req.params;
        
        const overtimeEntry = await Overtime.findByPk(id);
        
        if (!overtimeEntry) {
            return res.status(404).json({ 
                msg: "Entry lembur tidak ditemukan" 
            });
        }

        await Overtime.destroy({
            where: { id: id }
        });

        res.status(200).json({ 
            msg: "Entry lembur berhasil dihapus" 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ 
            msg: "Terjadi kesalahan server",
            error: error.message 
        });
    }
};