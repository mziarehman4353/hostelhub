import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await requireUser(["ADMIN"]);

    const { id } = await context.params;

    const body = await request.json();


    const member = await prisma.user.update({
      where: {
        id,
      },
      data: {
        isActive: Boolean(body.isActive),
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });


    return NextResponse.json(member);

  } catch (error) {
    return apiError(error);
  }
}



export async function DELETE(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {

    await requireUser(["ADMIN"]);

    const { id } = await context.params;


    const [
      contributions,
      expenses,
      leaves,
      attendance,
    ] = await Promise.all([

      prisma.monthlyContribution.count({
        where:{
          userId:id
        }
      }),

      prisma.expense.count({
        where:{
          buyerId:id
        }
      }),

      prisma.leaveRequest.count({
        where:{
          userId:id
        }
      }),

      prisma.attendance.count({
        where:{
          userId:id
        }
      })

    ]);



    if (
      contributions > 0 ||
      expenses > 0 ||
      leaves > 0 ||
      attendance > 0
    ) {

      return NextResponse.json(
        {
          error:
          "Cannot delete this member because historical records exist. Deactivate instead."
        },
        {
          status:400
        }
      );

    }



    await prisma.user.delete({
      where:{
        id
      }
    });



    return NextResponse.json({
      success:true,
      message:"Member deleted."
    });



  } catch(error){

    return apiError(error);

  }
}