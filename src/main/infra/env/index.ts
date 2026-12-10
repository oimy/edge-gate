import dotenv from 'dotenv';

export const initEnv = () => {
    dotenv.config({debug: process.env.NODE_ENV !== 'production'});
}