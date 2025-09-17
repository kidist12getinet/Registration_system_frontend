"use client"

import type React from "react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { FaCreditCard, FaUniversity, FaMobile, FaMoneyBillWave } from "react-icons/fa"
import type { PaymentMethod as PaymentMethodType } from "../services/paymentService"

const paymentMethodSchema = z.object({
    type: z.enum(["Credit Card", "Bank Transfer", "Mobile Payment", "Cash"], {
        required_error: "Please select a payment method",
    }),
    cardNumber: z.string().optional(),
    cardHolderName: z.string().optional(),
    expiryDate: z.string().optional(),
    cvv: z.string().optional(),
    bankName: z.string().optional(),
    accountNumber: z.string().optional(),
    mobileProvider: z.string().optional(),
    mobileNumber: z.string().optional(),
}).refine((data) => {
    if (data.type === "Credit Card") {
        return data.cardNumber && data.cardHolderName && data.expiryDate && data.cvv
    }
    if (data.type === "Bank Transfer") {
        return data.bankName && data.accountNumber
    }
    if (data.type === "Mobile Payment") {
        return data.mobileProvider && data.mobileNumber
    }
    return true
}, {
    message: "Please fill in all required fields for the selected payment method",
})

type PaymentMethodFormValues = z.infer<typeof paymentMethodSchema>

interface PaymentMethodProps {
    onSubmit: (paymentMethod: PaymentMethodType) => void
    onCancel: () => void
    isSubmitting?: boolean
    coursePrice?: string
}

const PaymentMethod: React.FC<PaymentMethodProps> = ({
    onSubmit,
    onCancel,
    isSubmitting = false,
    coursePrice,
}) => {
    const [selectedMethod, setSelectedMethod] = useState<string>("")

    const {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<PaymentMethodFormValues>({
        resolver: zodResolver(paymentMethodSchema),
        defaultValues: {
            type: "Credit Card",
        },
    })

    const watchedType = watch("type")

    const handleMethodSelect = (method: string) => {
        setSelectedMethod(method)
        setValue("type", method as any)
    }

    const onFormSubmit = (data: PaymentMethodFormValues) => {
        const paymentMethod: PaymentMethodType = {
            type: data.type,
            cardNumber: data.cardNumber,
            cardHolderName: data.cardHolderName,
            expiryDate: data.expiryDate,
            cvv: data.cvv,
            bankName: data.bankName,
            accountNumber: data.accountNumber,
            mobileProvider: data.mobileProvider,
            mobileNumber: data.mobileNumber,
        }
        onSubmit(paymentMethod)
    }

    const paymentMethods = [
        {
            id: "Credit Card",
            name: "Credit Card",
            icon: FaCreditCard,
            description: "Pay with Visa, Mastercard, or other major credit cards",
        },
        {
            id: "Bank Transfer",
            name: "Bank Transfer",
            icon: FaUniversity,
            description: "Direct bank transfer to our account",
        },
        {
            id: "Mobile Payment",
            name: "Mobile Payment",
            icon: FaMobile,
            description: "Pay using mobile money services",
        },
        {
            id: "Cash",
            name: "Cash Payment",
            icon: FaMoneyBillWave,
            description: "Pay in cash at our office",
        },
    ]

    return (
        <div className="w-full max-w-2xl bg-white p-8 rounded-lg shadow-md">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Payment Method</h2>
                {coursePrice && (
                    <p className="text-lg text-gray-600">
                        Course Fee: <span className="font-semibold text-[#424747]">{coursePrice}</span>
                    </p>
                )}
            </div>

            <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                {/* Payment Method Selection */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">Select Payment Method</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {paymentMethods.map((method) => (
                            <div
                                key={method.id}
                                className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedMethod === method.id || watchedType === method.id
                                    ? "border-[#424747] bg-[#F8F9FF]"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                                onClick={() => handleMethodSelect(method.id)}
                            >
                                <div className="flex items-center mb-2">
                                    <method.icon className="text-[#424747] text-xl mr-3" />
                                    <h4 className="font-medium text-gray-800">{method.name}</h4>
                                </div>
                                <p className="text-sm text-gray-600">{method.description}</p>
                            </div>
                        ))}
                    </div>
                    {errors.type && <p className="text-red-500 text-sm mt-2">{errors.type.message}</p>}
                </div>

                {/* Credit Card Fields */}
                {watchedType === "Credit Card" && (
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-800">Credit Card Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                                    Card Number
                                </label>
                                <input
                                    id="cardNumber"
                                    type="text"
                                    {...register("cardNumber")}
                                    placeholder="1234 5678 9012 3456"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.cardNumber && <p className="text-red-500 text-sm">{errors.cardNumber.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="cardHolderName" className="block text-sm font-medium text-gray-700 mb-1">
                                    Card Holder Name
                                </label>
                                <input
                                    id="cardHolderName"
                                    type="text"
                                    {...register("cardHolderName")}
                                    placeholder="John Doe"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.cardHolderName && <p className="text-red-500 text-sm">{errors.cardHolderName.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                                    Expiry Date
                                </label>
                                <input
                                    id="expiryDate"
                                    type="text"
                                    {...register("expiryDate")}
                                    placeholder="MM/YY"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.expiryDate && <p className="text-red-500 text-sm">{errors.expiryDate.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                                    CVV
                                </label>
                                <input
                                    id="cvv"
                                    type="text"
                                    {...register("cvv")}
                                    placeholder="123"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.cvv && <p className="text-red-500 text-sm">{errors.cvv.message}</p>}
                            </div>
                        </div>
                    </div>
                )}

                {/* Bank Transfer Fields */}
                {watchedType === "Bank Transfer" && (
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-800">Bank Transfer Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="bankName" className="block text-sm font-medium text-gray-700 mb-1">
                                    Bank Name
                                </label>
                                <select
                                    id="bankName"
                                    {...register("bankName")}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                >
                                    <option value="">Select bank</option>
                                    <option value="Commercial Bank of Ethiopia">Commercial Bank of Ethiopia</option>
                                    <option value="Awash Bank">Awash Bank</option>
                                    <option value="Dashen Bank">Dashen Bank</option>
                                    <option value="Bank of Abyssinia">Bank of Abyssinia</option>
                                    <option value="Wegagen Bank">Wegagen Bank</option>
                                    <option value="Nib International Bank">Nib International Bank</option>
                                    <option value="United Bank">United Bank</option>
                                    <option value="Zemen Bank">Zemen Bank</option>
                                    <option value="Berhan International Bank">Berhan International Bank</option>
                                    <option value="Abay Bank">Abay Bank</option>
                                    <option value="Addis International Bank">Addis International Bank</option>
                                    <option value="Amhara Bank">Amhara Bank</option>
                                    <option value="Ahadu Bank">Ahadu Bank</option>
                                    <option value="Goh Betoch Bank">Goh Betoch Bank</option>
                                    <option value="Hibret Bank">Hibret Bank</option>
                                    <option value="Oromia Bank">Oromia Bank</option>
                                    <option value="Shabelle Bank">Shabelle Bank</option>
                                    <option value="Siinqee Bank">Siinqee Bank</option>
                                    <option value="Tsehay Bank">Tsehay Bank</option>
                                    <option value="ZamZam Bank">ZamZam Bank</option>
                                </select>
                                {errors.bankName && <p className="text-red-500 text-sm">{errors.bankName.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-700 mb-1">
                                    Account Number
                                </label>
                                <input
                                    id="accountNumber"
                                    type="text"
                                    {...register("accountNumber")}
                                    placeholder="1234567890"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.accountNumber && <p className="text-red-500 text-sm">{errors.accountNumber.message}</p>}
                            </div>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                            <p className="text-sm text-blue-800">
                                <strong>Note:</strong> Please include your student ID and course CRN in the transfer reference.
                                Bank transfers in Ethiopia typically take 1-3 business days to process.
                            </p>
                        </div>
                    </div>
                )}

                {/* Mobile Payment Fields */}
                {watchedType === "Mobile Payment" && (
                    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-800">Mobile Payment Information</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="mobileProvider" className="block text-sm font-medium text-gray-700 mb-1">
                                    Mobile Provider
                                </label>
                                <select
                                    id="mobileProvider"
                                    {...register("mobileProvider")}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                >
                                    <option value="">Select provider</option>
                                    <option value="Telebirr">Telebirr (Ethio Telecom)</option>
                                    <option value="CBE Birr">CBE Birr (Commercial Bank of Ethiopia)</option>
                                    <option value="Amole">Amole (Dashen Bank)</option>
                                    <option value="M-Birr">M-Birr</option>
                                    <option value="HelloCash">HelloCash (Safaricom Ethiopia)</option>
                                    <option value="Kacha">Kacha (Lion International Bank)</option>
                                    <option value="Chapa">Chapa</option>
                                    <option value="ArifPay">ArifPay</option>
                                </select>
                                {errors.mobileProvider && <p className="text-red-500 text-sm">{errors.mobileProvider.message}</p>}
                            </div>

                            <div>
                                <label htmlFor="mobileNumber" className="block text-sm font-medium text-gray-700 mb-1">
                                    Mobile Number
                                </label>
                                <input
                                    id="mobileNumber"
                                    type="tel"
                                    {...register("mobileNumber")}
                                    placeholder="0912345678 (Ethiopian format)"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#424747] focus:border-[#424747]"
                                />
                                {errors.mobileNumber && <p className="text-red-500 text-sm">{errors.mobileNumber.message}</p>}
                            </div>
                        </div>
                    </div>
                )}

                {/* Cash Payment Info */}
                {watchedType === "Cash" && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-800 mb-2">Cash Payment</h4>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                            <p className="text-sm text-yellow-800">
                                <strong>Instructions:</strong> Please visit our office to make cash payment. Bring a valid ID and your registration confirmation.
                            </p>
                        </div>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between pt-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
                    >
                        Back
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-6 py-2 rounded-md transition-colors ${isSubmitting
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-[#424747] text-white hover:bg-[#333]"
                            }`}
                    >
                        {isSubmitting ? "Processing..." : "Complete Payment"}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default PaymentMethod