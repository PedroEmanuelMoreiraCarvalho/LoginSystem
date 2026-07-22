import mongoose, { Schema, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const userSchema = new Schema<IUser>(
  {
    name: {
        type: String,
        required: [true, 'Nome é obrigatório'],
        trim: true,
        minlength: [3, 'Nome deve ter no mínimo 3 caracteres'],
        maxlength: [50, 'Nome deve ter no máximo 50 caracteres']
    },
    email: {
        type: String,
        required: [true, 'Email é obrigatório'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Email inválido']
    },
    password: {
        type: String,
        required: [true, 'Senha é obrigatória'],
        minlength: [6, 'Senha deve ter no mínimo 6 caracteres'],
        select: false // Não retorna a senha por padrão
    }
  },
  {
    timestamps: true,
    toJSON: {
        transform: (_doc, ret) => {
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    }
  }
);

// Middleware para hash da senha antes de salvar
userSchema.pre<IUser>('save', async function(next) {
    if (!this.isModified('password')) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: any) {
        next(error);
    }
});

// Método para comparar senhas
userSchema.methods.comparePassword = async function(
    candidatePassword: string
): Promise<boolean> {
    const user = await User.findOne({email: this.email}).select('password')
    if(!user) {
        throw new Error('Usuário não encontrado');
    }
    return bcrypt.compare(candidatePassword, user.password);
};

// Método estático para encontrar por email
userSchema.statics.findByEmail = function(email: string) {
    return this.findOne({ email });
};

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);

export default User;