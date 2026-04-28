import { Sequelize } from 'sequelize';
import db from '../config/Database.js';

const {DataTypes} = Sequelize;

const Overtime = db.define('overtime_entries', {
    id: {
        type: DataTypes.INTEGER(11),
        allowNull: false,
        autoIncrement: true,
        primaryKey: true
    },
    nik: {
        type: DataTypes.STRING(16),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    nama_pegawai: {
        type: DataTypes.STRING(100),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    tanggal: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            notEmpty: true,
            isDate: true
        }
    },
    jam_lembur: {
        type: DataTypes.DECIMAL(4, 2),
        allowNull: false,
        validate: {
            notEmpty: true,
            min: 1,
            max: 6,
            isDecimal: true
        }
    },
    alasan: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true,
            len: [10, 500]
        }
    },
    status: {
        type: DataTypes.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending',
        allowNull: false
    },
    bulan: {
        type: DataTypes.STRING(15),
        allowNull: false
    },
    tahun: {
        type: DataTypes.INTEGER(4),
        allowNull: false
    }
}, {
    freezeTableName: true,
    timestamps: true
});

export default Overtime;