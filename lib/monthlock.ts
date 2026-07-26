import { prisma } from "@/lib/prisma";


export async function ensureMonthOpen(
  month:number,
  year:number
){

const closed =
await prisma.monthlySummary.findUnique({

where:{
month_year:{
month,
year
}
}

});


if(closed?.isClosed){

throw new Error(
"MONTH_CLOSED"
);

}


}