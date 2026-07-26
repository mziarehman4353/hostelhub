import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ExpenseCategory } from "@prisma/client";
import { NextResponse } from "next/server";


export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await requireUser(["ADMIN", "TREASURER"]);

    const { id } = await context.params;

    const body = await request.json();


    const amount = Number(body.amount);


    if (
      !body.item?.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return NextResponse.json(
        {
          error: "Invalid expense data."
        },
        {
          status:400
        }
      );
    }


    const category =
      Object.values(ExpenseCategory).includes(body.category)
        ? body.category
        : "OTHER";


    const updated =
      await prisma.expense.update({

        where:{
          id,
        },

        data:{
          item: body.item.trim(),

          amount,

          category,

          notes:
            body.notes?.trim() || null,

          reimbursementStatus:
            body.reimbursementStatus === "PAID"
              ? "PAID"
              : "PENDING",

          reimbursedAt:
            body.reimbursementStatus === "PAID"
              ? new Date()
              : null,
        },

      });


    return NextResponse.json(updated);


  } catch(error){

    return apiError(error);

  }
}



export async function DELETE(
  request: Request,
  context:{
    params:Promise<{id:string}>
  }
){

  try{

    await requireUser(["ADMIN"]);


    const {id}=await context.params;


    await prisma.expense.delete({

      where:{
        id,
      },

    });


    return NextResponse.json({

      success:true,

      message:"Expense deleted."

    });


  }catch(error){

    return apiError(error);

  }

}