import { onTime } from "./functions";
import { OTP } from "../../prisma/models"

const generateOTPCode = (length = 8) => {
  let code = "";
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  for (let i = 0; i < length; i++) code += chars.charAt(Math.floor(Math.random() * chars.length))
  return code;
};

export const generateOTP = async ( targetId: string , type: string = 'signup OTP' , validity = 10 ) => {

  const code = generateOTPCode(8);

  await OTP.create({
    data: {
      code,
      type,
      targetId,
      validity,
    }
  });

  return code;
}

export const validateOTP = async ( id: string , code: string , target: string = 'user' ) => {
  try {
    const targetId = String(id)

    if (!targetId) throw new Error('User not found')

    const otps = await OTP.findMany({
      where: { targetId },
      orderBy: { createdAt: 'desc' }
    })

    if ( otps.length === 0 ) throw new Error('No OTP generated for ' + target )

    const otp = otps[0]
    const validity = Number(otp.validity);
    
    if ( otp.code !== code.trim().toUpperCase()) throw new Error("Incorrect OTP code");

    if ( otp.expired ) throw new Error('OTP expired')

    await OTP.updateMany({
      where: { targetId },
      data: { expired: true }
    })

    if ( !onTime( otp.createdAt , validity )) throw new Error("OTP expired" )

    await OTP.deleteMany({
      where: { targetId }
    })

    return true
  } catch {
    throw new Error( 'Could not validate OTP. Try again later')
  }
}